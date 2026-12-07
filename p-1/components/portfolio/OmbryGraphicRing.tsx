"use client";

import * as React from "react";
import { SiFigma, SiFramer, SiReact } from "react-icons/si";
import useBodyScrollLock from "@/hooks/useBodyScrollLock";
import {
  approach,
  buildRingMetrics,
  clamp,
  distanceToNextPrint,
  evalRailPoint,
  PORTFOLIO_RING_PRINTS,
  ringPosToPx,
  shortestPrintDelta,
  smoothstep,
  solveCubicBezier,
  type RingPrintSpec,
} from "@/lib/ombry-math";
import {
  createPlaceholderTexture,
  DARK_PALETTE,
  initOmbryGL,
  LIGHT_PALETTE,
  makePerspectiveMatrix,
  makeViewMatrix,
  projectToScreen,
  uploadCanvasTexture,
  type OmbryGLContext,
} from "@/lib/ombry-webgl";
import PillNav from "./PillNav";
import "./OmbryGraphicRing.css";

interface LoadedTexture {
  tex: WebGLTexture;
  aspect: number;
  isObjectUrl?: boolean;
}

interface ActiveStepGlide {
  startTime: number;
  duration: number;
  amount: number;
  prevEval: number;
}

interface OmbryGraphicRingProps {
  onExitPortfolio?: () => void;
  embedded?: boolean;
}

export default function OmbryGraphicRing({
  onExitPortfolio,
  embedded = false,
}: OmbryGraphicRingProps) {
  useBodyScrollLock(!embedded);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const numbersRef = React.useRef<(HTMLSpanElement | null)[]>([]);
  const thumbsRowRef = React.useRef<HTMLDivElement>(null);
  const thumbBtnsRef = React.useRef<(HTMLButtonElement | null)[]>([]);
  const projectBodyRef = React.useRef<HTMLDivElement>(null);
  const navRef = React.useRef<HTMLDivElement>(null);
  const captionRef = React.useRef<HTMLDivElement>(null);
  const captionTitleRef = React.useRef<HTMLSpanElement>(null);
  const projectLineRefs = React.useRef<(HTMLSpanElement | null)[]>([]);

  const [specs, setSpecs] = React.useState<RingPrintSpec[]>(
    PORTFOLIO_RING_PRINTS,
  );
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [displayThemeLabel, setDisplayThemeLabel] = React.useState<
    "DARK" | "LIGHT"
  >("DARK");
  const [frontIndex, setFrontIndex] = React.useState(2); // 03 (zero-based 2)
  const [captionIndex, setCaptionIndex] = React.useState(2);
  const [projectOpen, setProjectOpen] = React.useState(false);
  const [openedPrintIndex, setOpenedPrintIndex] = React.useState<number>(2);
  const [wantedThumbSlot, setWantedThumbSlot] = React.useState<number>(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const [webglFailed, setWebglFailed] = React.useState(false);
  const [thumbUrls, setThumbUrls] = React.useState<string[]>(() =>
    PORTFOLIO_RING_PRINTS.map((p) => p.src),
  );
  const pillNavItems = React.useMemo(
    () => [
      { label: displayThemeLabel, ariaLabel: "Toggle theme" },
      { label: "FRONT VIEW" },
      { label: "LOAD PHOTOS" },
      ...(onExitPortfolio ? [{ label: "EXIT" }] : []),
    ],
    [displayThemeLabel, onExitPortfolio],
  );

  // Refs synced for animation loop
  const specsRef = React.useRef(specs);
  const themeRef = React.useRef(theme);
  const frontIndexRef = React.useRef(frontIndex);
  const captionIndexRef = React.useRef(captionIndex);

  React.useEffect(() => {
    specsRef.current = specs;
  }, [specs]);
  React.useEffect(() => {
    themeRef.current = theme;
  }, [theme]);
  React.useEffect(() => {
    frontIndexRef.current = frontIndex;
  }, [frontIndex]);
  React.useEffect(() => {
    captionIndexRef.current = captionIndex;
  }, [captionIndex]);

  const glCtxRef = React.useRef<OmbryGLContext | null>(null);
  const texturesRef = React.useRef<LoadedTexture[]>([]);
  const visitorUrlsRef = React.useRef<string[]>([]);

  // Mutable simulation state
  const simRef = React.useRef({
    W: 1440,
    H: 900,
    dpr: 1,
    metrics: buildRingMetrics(1440, 900, PORTFOLIO_RING_PRINTS, false),
    isVisitor: false,
    reducedMotion: false,
    hasMountedCaption: false,

    // Position along ring (in print units; starts resting at print 03 -> index 2)
    posTarget: 2,
    posGoal: 2,
    pos: 2,
    posVel: 0,
    posStiffness: 30,
    wheelSnapTimer: 0,
    wheelLockUntil: 0,
    glides: [] as ActiveStepGlide[],

    // Camera tilt & springs
    tiltTargetDeg: 0,
    tiltGoalRad: 0,
    pitch: 0,
    pitchVel: 0,
    liftGoal: 0,
    lift: 0,
    liftVel: 0,
    distGoal: 0,
    dist: 0,
    distVel: 0,
    pan: 0,
    zoomSpringGoal: 1,
    zoomSpring: 1,
    zoomSpringVel: 0,

    // Drag state
    pointerDown: false,
    dragging: false,
    dragKind: "none" as "none" | "ring" | "open",
    downX: 0,
    downY: 0,
    startPosTarget: 2,
    startTiltDeg: 0,
    startOpenSlideX: 0,
    openSlideX: 0,
    lastDragTime: 0,
    dragVelPrints: 0,

    // Paper physics (per print)
    prevPx: 0,
    prevVelPx: 0,
    historyReset: true,
    sway: new Float32Array(32),
    swayVel: new Float32Array(32),
    flare: new Float32Array(32),
    flareVel: new Float32Array(32),
    ripple: 0,
    rippleVel: 0,
    rippleHistory: new Float32Array(256),
    rippleHead: 0,

    // Number occlusion opacity state
    numHidden: new Float32Array(32),
    frontScreenBounds: [] as {
      idx: number;
      cosAngle: number;
      facing: number;
      minX: number;
      maxX: number;
      minY: number;
      maxY: number;
      depth: number;
      pts: { x: number; y: number }[];
    }[],

    // Project open / close animation
    projAnim: "closed" as "closed" | "opening" | "open" | "closing",
    projStartTime: 0,
    projEndRollDelay: 0,
    P: 0,
    veilGoal: 0,
    veilMid: 0,
    veil: 0,
    veilAtOpen: 0,
    openIndex: 2,
    openRanks: new Int32Array(32),
    wordsShown: false,
    wordsLeavingUntil: 0,
    captionOpenCommitted: false,

    // Ink-soak state (thumbnail transition)
    soakActive: false,
    soakStartTime: 0,
    soakSlot: 0,
    currentPhotoIdx: 2,
    nextPhotoIdx: 2,
    soakOriginX: 0.2,
    soakOriginY: 1.1,
    soakFrontStart: 0,
    soakFrontEnd: 1.8,
    hoverTimer: 0,

    // Dark/Light drop state
    dropActive: false,
    dropStartTime: 0,
    dropOldTheme: "light" as "light" | "dark",
    dropNewTheme: "light" as "light" | "dark",
    dropOrigin: { x: 1300, y: 30 },
    dropMaxRadius: 1800,
    dropTextTargets: [] as {
      el: HTMLElement;
      kind: "ink" | "muted";
      cx: number;
      cy: number;
    }[],
  });

  // Helper: sync caption title slide transition
  const triggerCaptionChange = React.useCallback((nextIdx: number) => {
    setCaptionIndex(nextIdx);
    const titleEl = captionTitleRef.current;
    if (!titleEl) return;
    if (!simRef.current.hasMountedCaption) {
      simRef.current.hasMountedCaption = true;
      return;
    }
    if (simRef.current.reducedMotion) return;

    titleEl.style.transition = "none";
    titleEl.style.transform = "translateY(105%)";
    void titleEl.offsetHeight;
    titleEl.style.transition = "transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)";
    titleEl.style.transform = "translateY(0)";
  }, []);

  // Load default graphic design textures or custom visitor textures
  const loadTexturesFromSpecs = React.useCallback(
    (glCtx: OmbryGLContext, nextSpecs: RingPrintSpec[]) => {
      // Dispose old non-placeholder textures cleanly
      texturesRef.current.forEach((entry) => {
        glCtx.gl.deleteTexture(entry.tex);
      });

      const entries: LoadedTexture[] = nextSpecs.map((spec) => ({
        tex: createPlaceholderTexture(glCtx.gl, spec.placeholderHex),
        aspect: spec.baseWidth / Math.max(1, spec.baseHeight),
      }));
      texturesRef.current = entries;

      nextSpecs.forEach((spec, idx) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (!glCtxRef.current || texturesRef.current !== entries) return;
          const tex = uploadCanvasTexture(glCtxRef.current, img);
          glCtxRef.current.gl.deleteTexture(entries[idx].tex);
          entries[idx] = {
            tex,
            aspect: img.naturalWidth / Math.max(1, img.naturalHeight),
          };
        };
        img.src = spec.src;
      });
    },
    [],
  );

  // Start ink-soak transition to target print index
  const startInkSoak = React.useCallback(
    (targetPhotoIdx: number, slot: number, forceImmediate = false) => {
      const s = simRef.current;
      if (s.projAnim !== "open" && !forceImmediate) return;
      if (s.soakActive && !forceImmediate) return;
      if (targetPhotoIdx === s.currentPhotoIdx) return;

      const thumbBtn = thumbBtnsRef.current[slot];
      const canvasEl = canvasRef.current;
      const openPrint = s.metrics.prints[s.openIndex];
      if (!openPrint) return;

      // Project print top-left in CSS px or compute directly from open box
      let ox = 0.25;
      let oy = 1.08;
      if (thumbBtn && canvasEl) {
        const tRect = thumbBtn.getBoundingClientRect();
        const thumbCx = tRect.left + tRect.width * 0.5;
        const thumbCy = tRect.top + tRect.height * 0.5;
        const projScreen = s.frontScreenBounds.find(
          (b) => b.idx === s.openIndex,
        );
        if (projScreen) {
          const printHpx = Math.max(1, projScreen.maxY - projScreen.minY);
          ox = (thumbCx - projScreen.minX) / printHpx;
          oy = (thumbCy - projScreen.minY) / printHpx;
        }
      }

      const wInH = openPrint.width / Math.max(1, openPrint.height);
      const corners = [
        Math.hypot(0 - ox, 0 - oy),
        Math.hypot(wInH - ox, 0 - oy),
        Math.hypot(0 - ox, 1 - oy),
        Math.hypot(wInH - ox, 1 - oy),
      ];
      const nearest = Math.min(...corners);
      const farthest = Math.max(...corners);

      s.soakOriginX = ox;
      s.soakOriginY = oy;
      s.soakFrontStart = nearest - 0.5 * 0.56 - 0.03;
      s.soakFrontEnd = farthest + 0.34 + 0.03 + 0.01;
      s.nextPhotoIdx = targetPhotoIdx;
      s.soakSlot = slot;
      s.soakStartTime = performance.now();
      s.soakActive = true;
      setWantedThumbSlot(slot);
    },
    [],
  );

  // Open project page for given print index
  const openProjectAt = React.useCallback(
    (targetIdx: number) => {
      const s = simRef.current;
      const n = s.metrics.prints.length;
      if (n === 0) return;
      if (s.projAnim === "opening" || s.projAnim === "open") return;

      const delta = shortestPrintDelta(s.posTarget, targetIdx, n);
      if (Math.abs(delta) > 0.05) {
        if (s.reducedMotion) {
          s.posTarget += delta;
          s.posGoal = s.posTarget;
          s.pos = s.posTarget;
        } else {
          // Additive glide (does not double-add onto posTarget beforehand)
          const dur = Math.min(
            2.2,
            1.5 + Math.max(0, Math.abs(delta) - 1) * 0.2,
          );
          s.glides.push({
            startTime: performance.now(),
            duration: dur * 1000,
            amount: delta,
            prevEval: 0,
          });
        }
      }

      s.openIndex = targetIdx;
      s.currentPhotoIdx = targetIdx;
      s.nextPhotoIdx = targetIdx;
      s.soakActive = false;
      s.openSlideX = 0;

      // Compute ranks for rolling neighbours nearest-first (rank capped at 8)
      for (let i = 0; i < n; i++) {
        if (i === targetIdx) {
          s.openRanks[i] = 0;
        } else {
          const d = Math.abs(shortestPrintDelta(targetIdx, i, n));
          s.openRanks[i] = clamp(Math.round(d), 1, 8);
        }
      }

      s.projAnim = "opening";
      s.projStartTime = performance.now();
      s.veilAtOpen = s.veil;
      s.wordsShown = false;
      s.captionOpenCommitted = false;

      setOpenedPrintIndex(targetIdx);
      setWantedThumbSlot(0);
      setProjectOpen(true);

      // Reset line & thumb initial hidden transforms
      projectLineRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transition = "none";
        el.style.transform = s.reducedMotion
          ? "translateY(0)"
          : "translateY(105%)";
      });
      thumbBtnsRef.current.forEach((btn) => {
        if (!btn) return;
        btn.style.transition = "opacity 0.9s cubic-bezier(0.22,0.61,0.36,1)";
        btn.style.clipPath = s.reducedMotion ? "inset(0)" : "inset(0 0 100% 0)";
      });

      if (s.reducedMotion) {
        s.P = 1;
        s.projAnim = "open";
        s.wordsShown = true;
        s.captionOpenCommitted = true;
        triggerCaptionChange(targetIdx);
      }
    },
    [triggerCaptionChange],
  );

  // Close project page and return to ring
  const closeProject = React.useCallback((withWheelLock = false) => {
    const s = simRef.current;
    if (s.projAnim !== "open" && s.projAnim !== "opening") return;

    const now = performance.now();
    if (withWheelLock) {
      s.wheelLockUntil = now + 900;
    }

    // If switched to another thumbnail photo, soak cleanly back on the way out
    if (s.currentPhotoIdx !== s.openIndex) {
      s.soakActive = true;
      s.nextPhotoIdx = s.openIndex;
      s.soakStartTime = now;
      setWantedThumbSlot(0);
    }

    // Return tilt to 0 cleanly (if fully open, snap ring pitch/camera to level right away)
    if (s.P > 0.95) {
      s.tiltTargetDeg = 0;
      s.tiltGoalRad = 0;
      s.pitch = 0;
      s.pitchVel = 0;
    } else {
      s.tiltTargetDeg = 0;
    }

    // Animate words & thumbnails out in 0.28s
    projectLineRefs.current.forEach((el) => {
      if (!el) return;
      el.style.transition = s.reducedMotion
        ? "transform 0.01ms"
        : "transform 0.28s cubic-bezier(0.4, 0, 1, 1)";
      el.style.transform = "translateY(105%)";
    });
    thumbBtnsRef.current.forEach((btn) => {
      if (!btn) return;
      btn.style.transition = s.reducedMotion
        ? "clip-path 0.01ms"
        : "clip-path 0.28s cubic-bezier(0.4, 0, 1, 1)";
      btn.style.clipPath = "inset(0 0 100% 0)";
    });

    if (s.reducedMotion) {
      s.P = 0;
      s.projAnim = "closed";
      s.openSlideX = 0;
      setProjectOpen(false);
    } else {
      s.projAnim = "closing";
      s.projStartTime = now;
      s.wordsLeavingUntil = now + 280;
    }
  }, []);

  // Theme drop toggle
  const handleToggleTheme = React.useCallback(() => {
    const s = simRef.current;
    if (s.dropActive) return;

    const oldT = themeRef.current;
    const newT = oldT === "light" ? "dark" : "light";
    setDisplayThemeLabel(newT === "light" ? "DARK" : "LIGHT");

    const btnRect = navRef.current
      ?.querySelector<HTMLElement>('[aria-label="Toggle theme"]')
      ?.getBoundingClientRect();
    const ox = btnRect ? btnRect.left + btnRect.width / 2 : s.W - 140;
    const oy = btnRect ? btnRect.top + btnRect.height / 2 : 30;
    const maxCorner = Math.max(
      Math.hypot(0 - ox, 0 - oy),
      Math.hypot(s.W - ox, 0 - oy),
      Math.hypot(0 - ox, s.H - oy),
      Math.hypot(s.W - ox, s.H - oy),
    );

    s.dropOrigin = { x: ox, y: oy };
    s.dropMaxRadius = 1.12 * maxCorner + 8;
    s.dropOldTheme = oldT;
    s.dropNewTheme = newT;

    if (s.reducedMotion) {
      setTheme(newT);
      return;
    }

    // Collect text elements for radial clip gradient sync
    const rootEl = rootRef.current;
    const targets: {
      el: HTMLElement;
      kind: "ink" | "muted";
      cx: number;
      cy: number;
    }[] = [];
    if (rootEl) {
      rootEl
        .querySelectorAll<HTMLElement>("[data-ombry-tone]")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return;
          targets.push({
            el,
            kind: el.dataset.ombryTone === "muted" ? "muted" : "ink",
            cx: rect.left + rect.width / 2,
            cy: rect.top + rect.height / 2,
          });
        });
    }
    s.dropTextTargets = targets;
    s.dropStartTime = performance.now();
    s.dropActive = true;
  }, []);

  // Visitor photos handler (file picker & drop)
  const handleVisitorFiles = React.useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const imageFiles = Array.from(files)
        .filter((f) => f.type.startsWith("image/"))
        .slice(0, 24);
      if (imageFiles.length === 0) return;

      const year = String(new Date().getFullYear());
      const tasks = imageFiles.map(
        (file, idx) =>
          new Promise<{
            spec: RingPrintSpec;
            canvas: HTMLCanvasElement;
            thumbUrl: string;
          } | null>((resolve) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
              const maxSide = Math.max(img.naturalWidth, img.naturalHeight);
              const scale = maxSide > 1600 ? 1600 / maxSide : 1;
              const cw = Math.max(1, Math.round(img.naturalWidth * scale));
              const ch = Math.max(1, Math.round(img.naturalHeight * scale));
              const c = document.createElement("canvas");
              c.width = cw;
              c.height = ch;
              const c2d = c.getContext("2d");
              if (c2d) c2d.drawImage(img, 0, 0, cw, ch);

              const cleanName = file.name.replace(/\.[^.]+$/, "");
              resolve({
                spec: {
                  id: `visitor-${idx}-${Date.now()}`,
                  no: String(idx + 1).padStart(2, "0"),
                  title: cleanName || `Photo ${idx + 1}`,
                  src: url,
                  baseWidth: cw,
                  baseHeight: ch,
                  gapAfter: 32,
                  keepX: 0.5,
                  keepY: 0.5,
                  placeholderHex: "#30212f",
                  paperBorder: false,
                  shot: year,
                  work: "On this device only",
                  story: {
                    series: "Your photos",
                    mood: "As loaded",
                    noteLines: [
                      "Your photograph, hung on the ring.",
                      "It has not been uploaded anywhere",
                      "and is gone when the page closes.",
                    ],
                  },
                },
                canvas: c,
                thumbUrl: url,
              });
            };
            img.onerror = () => {
              URL.revokeObjectURL(url);
              resolve(null);
            };
            img.src = url;
          }),
      );

      void Promise.all(tasks).then((results) => {
        const valid = results.filter(
          (r): r is NonNullable<typeof r> => r !== null,
        );
        if (valid.length === 0) return;

        // Revoke previous visitor object URLs cleanly
        visitorUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
        visitorUrlsRef.current = valid.map((v) => v.thumbUrl);

        const nextSpecs = valid.map((v) => v.spec);
        const s = simRef.current;
        s.isVisitor = true;
        s.metrics = buildRingMetrics(s.W, s.H, nextSpecs, true);
        s.posTarget = 0;
        s.posGoal = 0;
        s.pos = 0;
        s.posVel = 0;
        s.historyReset = true;
        setSpecs(nextSpecs);
        setThumbUrls(valid.map((v) => v.thumbUrl));
        setFrontIndex(0);
        setCaptionIndex(0);
        if (s.projAnim !== "closed") {
          closeProject(false);
        }

        const glCtx = glCtxRef.current;
        if (glCtx) {
          texturesRef.current.forEach((t) => glCtx.gl.deleteTexture(t.tex));
          texturesRef.current = valid.map((v) => ({
            tex: uploadCanvasTexture(glCtx, v.canvas),
            aspect: v.canvas.width / Math.max(1, v.canvas.height),
            isObjectUrl: true,
          }));
        }
      });
    },
    [closeProject],
  );

  // Main WebGL2 setup, simulation, resize & animation loop
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2", {
        antialias: true,
        alpha: false,
        depth: true,
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    let glCtx: OmbryGLContext;
    try {
      glCtx = initOmbryGL(gl);
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    glCtxRef.current = glCtx;
    loadTexturesFromSpecs(glCtx, specsRef.current);

    const s = simRef.current;
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    s.reducedMotion = mqMotion.matches;

    const rebuildSize = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      s.W = W;
      s.H = H;
      s.dpr = dpr;
      s.metrics = buildRingMetrics(W, H, specsRef.current, s.isVisitor);
      s.historyReset = true;

      // Snap camera springs cleanly to goal on resize
      const p = s.tiltGoalRad;
      const steep = 1 - Math.cos(p);
      const liftRing = -s.metrics.H0 * (0.546 - 0.322 * steep);
      const sin2tan = 0.92 * 2 * Math.tan((15 * Math.PI) / 180);
      let distRing = Math.max(
        s.metrics.R + s.metrics.D,
        (2 * s.metrics.R * Math.abs(Math.sin(p)) + s.metrics.H0 * Math.cos(p)) /
          sin2tan,
      );
      if (W < H) {
        distRing = Math.max(
          distRing,
          (2 * s.metrics.R * Math.abs(Math.sin(p))) / (sin2tan * (W / H)),
        );
      }
      if (s.P <= 0.001) {
        s.liftGoal = s.lift = liftRing;
        s.distGoal = s.dist = distRing;
      }
    };

    rebuildSize();
    window.addEventListener("resize", rebuildSize);
    const onMotionChange = () => {
      s.reducedMotion = mqMotion.matches;
    };
    mqMotion.addEventListener("change", onMotionChange);

    // GL context loss / restore handlers
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      window.location.reload();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    let rafId = 0;
    let lastNow = performance.now();

    const stepSimulation = (dt: number, now: number) => {
      const m = s.metrics;
      const n = m.prints.length;
      if (n === 0) return;

      // Wheel auto-snap after 0.16s idle
      if (
        s.wheelSnapTimer > 0 &&
        now >= s.wheelSnapTimer &&
        !s.dragging &&
        s.projAnim === "closed"
      ) {
        s.wheelSnapTimer = 0;
        s.posTarget = Math.round(s.posTarget);
      }

      // Position springs + additive glide steps
      if (s.reducedMotion) {
        s.posGoal = s.posTarget;
        s.pos = s.posTarget;
        s.posVel = 0;
        s.glides.length = 0;
      } else {
        s.posGoal =
          s.dragKind === "ring"
            ? s.posTarget
            : approach(s.posGoal, s.posTarget, 5, dt);
        const kSpring = s.dragKind === "ring" ? 140 : 30;
        const omega = Math.sqrt(kSpring);
        const acc = kSpring * (s.posGoal - s.pos) - 2 * omega * s.posVel;
        s.posVel += acc * dt;
        s.pos += s.posVel * dt;

        // Additive glide curves
        for (let i = s.glides.length - 1; i >= 0; i--) {
          const g = s.glides[i];
          const t = clamp((now - g.startTime) / g.duration, 0, 1);
          const e = solveCubicBezier(0.45, 0, 0.12, 1, t);
          const deltaStep = (e - g.prevEval) * g.amount;
          g.prevEval = e;
          s.pos += deltaStep;
          s.posGoal += deltaStep;
          s.posTarget += deltaStep;
          if (t >= 1) s.glides.splice(i, 1);
        }
      }

      // Update active front print & caption
      const wrappedFront = ((Math.round(s.pos) % n) + n) % n;
      if (wrappedFront !== frontIndexRef.current) {
        setFrontIndex(wrappedFront);
      }
      if (s.projAnim === "closed" && wrappedFront !== captionIndexRef.current) {
        triggerCaptionChange(wrappedFront);
      }

      // Project open / close progress P
      if (s.projAnim === "opening") {
        const elapsed = (now - s.projStartTime) / 1000;
        const t = clamp(elapsed / 2.4, 0, 1);
        s.P = solveCubicBezier(0.25, 1, 0.5, 1, t);

        const veilTarget = Math.max(s.veilAtOpen, smoothstep(elapsed / 1.7));
        s.veilGoal = approach(s.veilGoal, veilTarget, 9, dt);
        s.veil = approach(s.veil, s.veilGoal, 9, dt);

        // At 1.5s reveal project lines (staggered 55ms) & thumbnails at 1.8s (+70ms)
        if (!s.wordsShown && elapsed >= 1.5) {
          s.wordsShown = true;
          projectLineRefs.current.forEach((el, idx) => {
            if (!el) return;
            el.style.transition = s.reducedMotion
              ? "transform 0.01ms"
              : `transform 1s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 55}ms`;
            el.style.transform = "translateY(0)";
          });
          thumbBtnsRef.current.forEach((btn, idx) => {
            if (!btn) return;
            btn.style.transition = s.reducedMotion
              ? "clip-path 0.01ms, opacity 0.9s"
              : `clip-path 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${300 + idx * 70}ms, opacity 0.9s cubic-bezier(0.22, 0.61, 0.36, 1)`;
            btn.style.clipPath = "inset(0)";
          });
        }

        if (!s.captionOpenCommitted && elapsed >= 2.4) {
          s.captionOpenCommitted = true;
          triggerCaptionChange(s.openIndex);
          s.projAnim = "open";
        }
      } else if (s.projAnim === "closing") {
        const elapsed = (now - s.projStartTime) / 1000;
        const pT = clamp((elapsed - 0.15) / 2.8, 0, 1);
        s.P = 1 - solveCubicBezier(0.65, 0.04, 0.4, 1, pT);

        const flat = s.P * s.P;
        const veilTarget = clamp(14 * flat, 0, 1);
        const rate = veilTarget > s.veil ? 9 : 2.4;
        s.veilGoal = approach(s.veilGoal, veilTarget, rate, dt);
        s.veil = approach(s.veil, s.veilGoal, rate, dt);

        if (pT >= 1 && s.veil < 0.01) {
          s.P = 0;
          s.veil = 0;
          s.veilGoal = 0;
          s.openSlideX = 0;
          s.projAnim = "closed";
          setProjectOpen(false);
          canvas.focus({ preventScroll: true });
        }
      }

      // Ink soak timer completion
      if (s.soakActive) {
        const elapsed = (now - s.soakStartTime) / 1000;
        if (elapsed >= 2.0) {
          s.soakActive = false;
          s.currentPhotoIdx = s.nextPhotoIdx;
        }
      }

      // Camera targets (blend ring vs opened print by P)
      const tiltRadTarget = (s.tiltTargetDeg * Math.PI) / 180;

      const openPrint = m.prints[s.openIndex] || m.prints[0];
      let openZoom = 1;
      let openCentreX = 0.27 * m.W;
      let openTop = m.H * 0.2;
      if (m.tier === "wide") {
        openZoom = Math.max(
          1,
          Math.min(
            (0.72 * m.H) / openPrint.height,
            (0.42 * m.W) / openPrint.width,
          ),
        );
        openCentreX = 0.27 * m.W;
        openTop = m.H / 2 - openZoom * (openPrint.height / 2 + 8 * m.U);
      } else if (m.tier === "short") {
        const thumbH = 36;
        const room = m.H - 72 - (thumbH + 8) - 10;
        openZoom = Math.max(
          0.4,
          Math.min(room / openPrint.height, (0.39 * m.W) / openPrint.width),
        );
        openCentreX = 0.235 * m.W;
        openTop = 72 + (room - openZoom * openPrint.height) / 2;
      } else {
        const head = m.W <= 560 ? 108 : 100;
        const thumbH = m.W <= 560 ? 39 : 45;
        const bodyTop = projectBodyRef.current
          ? projectBodyRef.current.getBoundingClientRect().top -
            (embedded ? (rootRef.current?.getBoundingClientRect().top ?? 0) : 0)
          : m.H * 0.62;
        const room = Math.max(40, bodyTop - 16 - (thumbH + 8) - head);
        openZoom = Math.max(
          0.4,
          Math.min(room / openPrint.height, (0.78 * m.W) / openPrint.width),
        );
        openCentreX = m.W / 2;
        openTop = head + (room - openZoom * openPrint.height) / 2;
      }

      const sin2tan = 0.92 * 2 * Math.tan((15 * Math.PI) / 180);
      const steepRing = 1 - Math.cos(s.pitch);
      const liftRing = -m.H0 * (0.546 - 0.322 * steepRing);
      let distRing = Math.max(
        m.R + m.D,
        (2 * m.R * Math.abs(Math.sin(s.pitch)) + m.H0 * Math.cos(s.pitch)) /
          sin2tan,
      );
      if (m.W < m.H) {
        distRing = Math.max(
          distRing,
          (2 * m.R * Math.abs(Math.sin(s.pitch))) / (sin2tan * (m.W / m.H)),
        );
      }

      const liftOpen = (openTop - m.H / 2) / openZoom;
      const distOpen = m.R + m.D / openZoom;
      const panOpen =
        (m.W / 2 - (openCentreX + openZoom * s.openSlideX)) / openZoom;

      const targetPitch = tiltRadTarget * (1 - s.P);
      const targetLift = liftRing * (1 - s.P) + liftOpen * s.P;
      const targetDist = distRing * (1 - s.P) + distOpen * s.P;
      s.pan = panOpen * s.P;

      if (s.reducedMotion) {
        s.tiltGoalRad = s.pitch = targetPitch;
        s.liftGoal = s.lift = targetLift;
        s.distGoal = s.dist = targetDist;
        s.pitchVel = s.liftVel = s.distVel = 0;
      } else {
        // Critically damped softened springs
        s.tiltGoalRad = approach(s.tiltGoalRad, targetPitch, 5, dt);
        s.pitchVel += (25 * (s.tiltGoalRad - s.pitch) - 10 * s.pitchVel) * dt;
        s.pitch += s.pitchVel * dt;

        s.liftGoal = approach(s.liftGoal, targetLift, 5, dt);
        s.liftVel += (10.24 * (s.liftGoal - s.lift) - 6.4 * s.liftVel) * dt;
        s.lift += s.liftVel * dt;

        s.distGoal = approach(s.distGoal, targetDist, 5, dt);
        s.distVel += (9 * (s.distGoal - s.dist) - 6 * s.distVel) * dt;
        s.dist += s.distVel * dt;
      }

      // Paper physics along the rail
      const px = ringPosToPx(s.pos, m);
      if (s.historyReset || s.reducedMotion) {
        s.prevPx = px;
        s.prevVelPx = 0;
        s.sway.fill(0);
        s.swayVel.fill(0);
        s.flare.fill(0);
        s.flareVel.fill(0);
        s.ripple = 0;
        s.rippleVel = 0;
        s.rippleHistory.fill(0);
        s.historyReset = false;
      } else {
        const velPx = (px - s.prevPx) / dt;
        const accel = clamp((velPx - s.prevVelPx) / dt, -30000, 30000);
        s.prevPx = px;
        s.prevVelPx = velPx;
        const spin = velPx / Math.max(1, m.R);

        for (let i = 0; i < n; i++) {
          const h = m.prints[i].height;
          const w = 2 * Math.PI * 1 * Math.sqrt(m.H0 / Math.max(1, h));

          const sAcc =
            0.85 * accel - w * w * s.sway[i] - 2 * 0.34 * w * s.swayVel[i];
          s.swayVel[i] += sAcc * dt;
          s.sway[i] = clamp(s.sway[i] + s.swayVel[i] * dt, -0.6 * h, 0.6 * h);

          const fAcc =
            spin * spin * m.R -
            w * w * s.flare[i] -
            2 * 0.7 * w * s.flareVel[i];
          s.flareVel[i] += fAcc * dt;
          s.flare[i] = clamp(s.flare[i] + s.flareVel[i] * dt, 0, 0.8 * h);
        }

        const rw = 2 * Math.PI * 2.4;
        const rAcc =
          0.1 * accel - rw * rw * s.ripple - 2 * 0.3 * rw * s.rippleVel;
        s.rippleVel += rAcc * dt;
        s.ripple += s.rippleVel * dt;
        s.rippleHead = (s.rippleHead + 1) % s.rippleHistory.length;
        s.rippleHistory[s.rippleHead] = s.ripple;
      }

      // Theme drop completion & text gradient updates
      if (s.dropActive) {
        const elapsed = (now - s.dropStartTime) / 1000;
        const t = clamp(elapsed / 1.9, 0, 1);
        const e = solveCubicBezier(0.65, 0.04, 0.4, 1, t);
        const curRadius = e * s.dropMaxRadius;

        const oldPal =
          s.dropOldTheme === "light" ? LIGHT_PALETTE : DARK_PALETTE;
        const newPal =
          s.dropNewTheme === "light" ? LIGHT_PALETTE : DARK_PALETTE;
        const oldInkCss = s.dropOldTheme === "light" ? "#4a1448" : "#fcf7fc";
        const newInkCss = s.dropNewTheme === "light" ? "#4a1448" : "#fcf7fc";
        const oldMutCss = s.dropOldTheme === "light" ? "#8a6689" : "#a78aa6";
        const newMutCss = s.dropNewTheme === "light" ? "#8a6689" : "#a78aa6";
        void oldPal;
        void newPal;

        for (const item of s.dropTextTargets) {
          const ang = Math.atan2(
            item.cy - s.dropOrigin.y,
            item.cx - s.dropOrigin.x,
          );
          const rAtAngle =
            curRadius *
            (1 + 0.05 * (1 - e) * Math.sin(3 * ang + elapsed * 1.4));
          const rect = item.el.getBoundingClientRect();
          const localX = s.dropOrigin.x - rect.left;
          const localY = s.dropOrigin.y - rect.top;
          const cNew = item.kind === "muted" ? newMutCss : newInkCss;
          const cOld = item.kind === "muted" ? oldMutCss : oldInkCss;

          item.el.style.color = "transparent";
          item.el.style.webkitBackgroundClip = "text";
          item.el.style.backgroundClip = "text";
          item.el.style.backgroundImage = `radial-gradient(circle at ${localX}px ${localY}px, ${cNew} 0px, ${cNew} ${rAtAngle.toFixed(
            1,
          )}px, ${cOld} ${(rAtAngle + 1.5).toFixed(1)}px)`;
        }

        if (t >= 1) {
          s.dropActive = false;
          for (const item of s.dropTextTargets) {
            item.el.style.color = "";
            item.el.style.webkitBackgroundClip = "";
            item.el.style.backgroundClip = "";
            item.el.style.backgroundImage = "";
          }
          s.dropTextTargets = [];
          setTheme(s.dropNewTheme);
        }
      }
    };

    const drawScene = (now: number) => {
      const m = s.metrics;
      const n = m.prints.length;
      if (!gl || n === 0) return;

      const flat = s.P * s.P;
      const k = (1 - flat) / m.R;
      const steep = 1 - Math.cos(s.pitch);
      const shiftDownPx = 0.0714 * m.H0 * (1 - steep) * (1 - flat);

      const proj = makePerspectiveMatrix(
        (30 * Math.PI) / 180,
        m.W / Math.max(1, m.H),
        20,
        16000,
        shiftDownPx,
        m.H,
      );
      const eyeX = s.pan;
      const eyeY = s.lift + Math.sin(s.pitch) * s.dist;
      const eyeZ = Math.cos(s.pitch) * s.dist;
      const view = makeViewMatrix(eyeX, eyeY, eyeZ, s.pan, s.lift, 0);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.frontFace(gl.CW);
      gl.disable(gl.CULL_FACE);

      // Theme & drop uniforms
      const basePal =
        themeRef.current === "light" ? LIGHT_PALETTE : DARK_PALETTE;
      const oldPal = s.dropActive
        ? s.dropOldTheme === "light"
          ? LIGHT_PALETTE
          : DARK_PALETTE
        : basePal;
      const newPal = s.dropActive
        ? s.dropNewTheme === "light"
          ? LIGHT_PALETTE
          : DARK_PALETTE
        : basePal;
      const dropElapsed = s.dropActive ? (now - s.dropStartTime) / 1000 : 0;
      const dropE = s.dropActive
        ? solveCubicBezier(0.65, 0.04, 0.4, 1, clamp(dropElapsed / 1.9, 0, 1))
        : 0;

      const bindDropUniforms = (
        u: Record<string, WebGLUniformLocation | null>,
      ) => {
        gl!.uniform2f(u.uViewport, m.W, m.H);
        gl!.uniform1f(u.uDpr, s.dpr);
        gl!.uniform1f(u.uDropActive, s.dropActive ? 1 : 0);
        gl!.uniform2f(u.uDropOrigin, s.dropOrigin.x, s.dropOrigin.y);
        gl!.uniform1f(u.uDropRadius, dropE * s.dropMaxRadius);
        gl!.uniform1f(u.uDropE, dropE);
        gl!.uniform1f(u.uDropTime, dropElapsed);
        gl!.uniform3fv(u.uOldPage, oldPal.page);
        gl!.uniform3fv(u.uNewPage, newPal.page);
        gl!.uniform3fv(u.uOldInk, oldPal.ink);
        gl!.uniform3fv(u.uNewInk, newPal.ink);
        gl!.uniform3fv(u.uOldRail, oldPal.rail);
        gl!.uniform3fv(u.uNewRail, newPal.rail);
      };

      // Pass 1: Background full-screen page colour without depth
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.useProgram(glCtx.bgProg);
      bindDropUniforms(glCtx.bgUniforms);
      gl.bindVertexArray(glCtx.bgVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Enable depth for prints + rail
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      // Compute wrapped ring center positions
      const px = ringPosToPx(s.pos, m);
      const halfC = m.circumference * 0.5;
      const printCenters: number[] = [];
      for (let i = 0; i < n; i++) {
        let c = m.prints[i].railCenter - px;
        if (s.projAnim === "closed" || s.P < 0.99) {
          c =
            ((((c + halfC) % m.circumference) + m.circumference) %
              m.circumference) -
            halfC;
        }
        printCenters.push(c);
      }

      // Compute print roll & far-side veil
      const projElapsed = (now - s.projStartTime) / 1000;
      s.frontScreenBounds = [];

      // Pass 2: Prints
      gl.useProgram(glCtx.printProg);
      bindDropUniforms(glCtx.printUniforms);
      gl.uniformMatrix4fv(glCtx.printUniforms.uProj, false, proj);
      gl.uniformMatrix4fv(glCtx.printUniforms.uView, false, view);
      gl.uniform1f(glCtx.printUniforms.uK, k);
      gl.uniform1f(glCtx.printUniforms.uR, m.R);
      gl.bindVertexArray(glCtx.printVao);

      for (let i = 0; i < n; i++) {
        const p = m.prints[i];
        const centerX = printCenters[i];
        const angle = (centerX / Math.max(1, m.R)) * (1 - flat);
        const farSide = smoothstep(
          (Math.abs(angle) - Math.PI / 2) / (0.35 * Math.PI),
        );

        let ownRoll = 0;
        if (i !== s.openIndex) {
          const rank = s.openRanks[i];
          if (s.projAnim === "opening") {
            const rt = clamp((projElapsed - 0.06 * rank) / 1.75, 0, 1);
            ownRoll = solveCubicBezier(0.86, 0, 0.07, 1, rt);
          } else if (s.projAnim === "open") {
            ownRoll = 1;
          } else if (s.projAnim === "closing") {
            const rt = clamp((projElapsed - (0.4 + 0.07 * rank)) / 2.0, 0, 1);
            ownRoll = 1 - solveCubicBezier(0.65, 0.04, 0.4, 1, rt);
          }
        }

        const effRoll = Math.max(ownRoll, s.veil * farSide);
        if (effRoll >= 0.993) continue;

        const sw =
          0.2 * p.height * Math.tanh(s.sway[i] / (0.2 * Math.max(1, p.height)));
        const fl =
          0.34 *
          p.height *
          Math.tanh(s.flare[i] / (0.34 * Math.max(1, p.height)));
        const hemLift =
          ((sw * sw + fl * fl) / (2 * Math.max(1, p.height))) * 0.7;

        const curEntry =
          texturesRef.current[
            i === s.openIndex && s.projAnim !== "closed" ? s.currentPhotoIdx : i
          ] || texturesRef.current[i];
        const nextEntry = texturesRef.current[s.nextPhotoIdx] || curEntry;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, curEntry.tex);
        gl.uniform1i(glCtx.printUniforms.uTex, 0);
        gl.uniform1f(glCtx.printUniforms.uTexAspect, curEntry.aspect);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, nextEntry.tex);
        gl.uniform1i(glCtx.printUniforms.uNextTex, 1);
        gl.uniform1f(glCtx.printUniforms.uNextAspect, nextEntry.aspect);

        const isSoakPrint = i === s.openIndex && s.soakActive;
        const soakElapsed = isSoakPrint ? (now - s.soakStartTime) / 1000 : 0;
        const soakE = isSoakPrint
          ? solveCubicBezier(
              0.22,
              0.24,
              0.6,
              0.84,
              clamp(soakElapsed / 2.0, 0, 1),
            )
          : 0;

        // Screen bounds for hit-testing, number occlusion & thumbnail tracking
        const tlRail = evalRailPoint(centerX - p.width / 2, k, m.R);
        const trRail = evalRailPoint(centerX + p.width / 2, k, m.R);
        const cRail = evalRailPoint(centerX, k, m.R);
        const pTL = projectToScreen(
          tlRail.X,
          0,
          tlRail.Z,
          proj,
          view,
          m.W,
          m.H,
        );
        const pTR = projectToScreen(
          trRail.X,
          0,
          trRail.Z,
          proj,
          view,
          m.W,
          m.H,
        );
        const pBL = projectToScreen(
          tlRail.X + tlRail.nx * fl,
          -p.height + hemLift,
          tlRail.Z + tlRail.nz * fl,
          proj,
          view,
          m.W,
          m.H,
        );
        const pBR = projectToScreen(
          trRail.X + trRail.nx * fl,
          -p.height + hemLift,
          trRail.Z + trRail.nz * fl,
          proj,
          view,
          m.W,
          m.H,
        );
        const pMid = projectToScreen(
          cRail.X,
          -p.height * 0.5,
          cRail.Z,
          proj,
          view,
          m.W,
          m.H,
        );

        const minX = Math.min(pTL.x, pTR.x, pBL.x, pBR.x);
        const maxX = Math.max(pTL.x, pTR.x, pBL.x, pBR.x);
        const minY = Math.min(pTL.y, pTR.y, pBL.y, pBR.y);
        const maxY = Math.max(pTL.y, pTR.y, pBL.y, pBR.y);
        const pxH = Math.max(1, maxY - minY);

        const cosAngle = Math.cos(angle);
        if (cosAngle > 0.08 && effRoll < 0.5) {
          s.frontScreenBounds.push({
            idx: i,
            cosAngle,
            facing: clamp((cosAngle - 0.08) / 0.3, 0, 1),
            minX,
            maxX,
            minY,
            maxY,
            depth: pMid.depth,
            pts: [pTL, pTR, pBR, pBL],
          });
        }

        // Update thumbnail row below open print
        if (
          i === s.openIndex &&
          s.projAnim !== "closed" &&
          thumbsRowRef.current
        ) {
          const rowEl = thumbsRowRef.current;
          const rowW = rowEl.offsetWidth || 324;
          const gapBelow = m.tier === "wide" ? 16 : 8;
          let tx = pBL.x;
          const ty = pBL.y + gapBelow;
          tx = Math.max(12, tx);
          if (m.tier === "short") {
            const limit = m.W * 0.47 - 10 - rowW;
            tx = Math.min(tx, Math.max(12, limit));
          } else {
            tx = Math.min(tx, m.W - rowW - 12);
          }
          rowEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        }

        gl.uniform1f(glCtx.printUniforms.uCenter, centerX);
        gl.uniform2f(glCtx.printUniforms.uSize, p.width, p.height);
        gl.uniform1f(glCtx.printUniforms.uSway, sw);
        gl.uniform1f(glCtx.printUniforms.uFlare, fl);
        gl.uniform1f(glCtx.printUniforms.uHemLift, hemLift);
        gl.uniform2f(glCtx.printUniforms.uKeep, p.keepX, p.keepY);
        const nextSpec = m.prints[s.nextPhotoIdx] || p;
        gl.uniform2f(
          glCtx.printUniforms.uNextKeep,
          nextSpec.keepX,
          nextSpec.keepY,
        );
        gl.uniform1f(glCtx.printUniforms.uBorder, p.paperBorder ? 1 : 0);
        gl.uniform1f(glCtx.printUniforms.uRoll, effRoll);
        gl.uniform1f(glCtx.printUniforms.uSoakActive, isSoakPrint ? 1 : 0);
        gl.uniform1f(glCtx.printUniforms.uSoakE, soakE);
        gl.uniform1f(glCtx.printUniforms.uSoakElapsed, soakElapsed);
        gl.uniform2f(
          glCtx.printUniforms.uSoakOrigin,
          s.soakOriginX,
          s.soakOriginY,
        );
        gl.uniform1f(glCtx.printUniforms.uSoakStart, s.soakFrontStart);
        gl.uniform1f(glCtx.printUniforms.uSoakEnd, s.soakFrontEnd);
        gl.uniform1f(glCtx.printUniforms.uSoakTime, now * 0.001);
        gl.uniform1f(glCtx.printUniforms.uPrintPxH, pxH);

        gl.drawElements(
          gl.TRIANGLES,
          glCtx.printIndexCount,
          gl.UNSIGNED_SHORT,
          0,
        );
      }

      // Pass 3: Rail dots (instanced)
      const dotSize = 6.6 * m.U;
      const dotY = 12.5 * m.U;
      const dotCenters: number[] = [];
      const dotShears: number[] = [];
      const dotVeils: number[] = [];
      const insideMarkerCenters: number[] = [];
      const insideMarkerShears: number[] = [];
      const insideMarkerVeils: number[] = [];

      for (let i = 0; i < n; i++) {
        const nextIdx = (i + 1) % n;
        const c0 = m.prints[i].railCenter;
        const c1 =
          nextIdx === 0
            ? m.prints[0].railCenter + m.circumference
            : m.prints[nextIdx].railCenter;
        const segDist = c1 - c0;
        const count = Math.max(1, Math.round(segDist / (16 * m.U)));
        for (let d = 0; d < count; d++) {
          let x = c0 + (d / count) * segDist - px;
          x =
            ((((x + halfC) % m.circumference) + m.circumference) %
              m.circumference) -
            halfC;
          const angle = (x / Math.max(1, m.R)) * (1 - flat);
          const farSide = smoothstep(
            (Math.abs(angle) - Math.PI / 2) / (0.35 * Math.PI),
          );
          const veilMix = s.veil * farSide;

          // Delayed ripple from 256-step history (|angle|/PI * 0.5s ago at ~120fps)
          const delaySteps = clamp(
            Math.round((Math.abs(angle) / Math.PI) * 0.5 * 120),
            0,
            s.rippleHistory.length - 1,
          );
          const histIdx =
            (s.rippleHead - delaySteps + s.rippleHistory.length) %
            s.rippleHistory.length;
          const rVal = s.rippleHistory[histIdx];
          const shear = Math.tanh(rVal) * 0.9 * 0.6 * dotSize;

          dotCenters.push(x);
          dotShears.push(shear);
          dotVeils.push(veilMix);

          // Check if inside front-center 16U marker
          if (Math.abs(x) <= 8 * m.U && Math.abs(angle) < 0.25) {
            insideMarkerCenters.push(x);
            insideMarkerShears.push(shear);
            insideMarkerVeils.push(0);
          }
        }
      }

      gl.useProgram(glCtx.dotProg);
      bindDropUniforms(glCtx.dotUniforms);
      gl.uniformMatrix4fv(glCtx.dotUniforms.uProj, false, proj);
      gl.uniformMatrix4fv(glCtx.dotUniforms.uView, false, view);
      gl.uniform1f(glCtx.dotUniforms.uK, k);
      gl.uniform1f(glCtx.dotUniforms.uR, m.R);
      gl.uniform1f(glCtx.dotUniforms.uDotSize, dotSize);
      gl.uniform1f(glCtx.dotUniforms.uDotY, dotY);
      gl.uniform1f(glCtx.dotUniforms.uZOffset, 0);
      gl.uniform1f(glCtx.dotUniforms.uForcePageColor, 0);

      gl.bindVertexArray(glCtx.dotVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.dotInstCenterBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(dotCenters),
        gl.DYNAMIC_DRAW,
      );
      gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.dotInstShearBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(dotShears),
        gl.DYNAMIC_DRAW,
      );
      gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.dotInstVeilBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(dotVeils),
        gl.DYNAMIC_DRAW,
      );
      gl.drawArraysInstanced(
        gl.TRIANGLES,
        0,
        glCtx.dotVertexCount,
        dotCenters.length,
      );

      // Pass 4: Fixed front-center hollow square marker (and occluded marker-dots)
      gl.useProgram(glCtx.solidProg);
      bindDropUniforms(glCtx.solidUniforms);
      gl.uniformMatrix4fv(glCtx.solidUniforms.uProj, false, proj);
      gl.uniformMatrix4fv(glCtx.solidUniforms.uView, false, view);
      gl.bindVertexArray(glCtx.squareVao);

      // Outer ink square at +1.5
      gl.uniform3f(glCtx.solidUniforms.uOrigin, 0, dotY, m.R + 1.5);
      gl.uniform1f(glCtx.solidUniforms.uSize, 16 * m.U);
      gl.uniform1f(glCtx.solidUniforms.uUseInk, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Inner page-colored square at +2.5 (inset 3.5U each side -> size 9U)
      gl.uniform3f(glCtx.solidUniforms.uOrigin, 0, dotY, m.R + 2.5);
      gl.uniform1f(glCtx.solidUniforms.uSize, 9 * m.U);
      gl.uniform1f(glCtx.solidUniforms.uUseInk, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Re-draw dot fragments inside marker in page colour at +3.5
      if (insideMarkerCenters.length > 0) {
        gl.useProgram(glCtx.dotProg);
        bindDropUniforms(glCtx.dotUniforms);
        gl.uniformMatrix4fv(glCtx.dotUniforms.uProj, false, proj);
        gl.uniformMatrix4fv(glCtx.dotUniforms.uView, false, view);
        gl.uniform1f(glCtx.dotUniforms.uK, k);
        gl.uniform1f(glCtx.dotUniforms.uR, m.R);
        gl.uniform1f(glCtx.dotUniforms.uDotSize, dotSize);
        gl.uniform1f(glCtx.dotUniforms.uDotY, dotY);
        gl.uniform1f(glCtx.dotUniforms.uZOffset, 3.5);
        gl.uniform1f(glCtx.dotUniforms.uForcePageColor, 1);

        gl.bindVertexArray(glCtx.dotVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.dotInstCenterBuf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(insideMarkerCenters),
          gl.DYNAMIC_DRAW,
        );
        gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.dotInstShearBuf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(insideMarkerShears),
          gl.DYNAMIC_DRAW,
        );
        gl.bindBuffer(gl.ARRAY_BUFFER, glCtx.dotInstVeilBuf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(insideMarkerVeils),
          gl.DYNAMIC_DRAW,
        );
        gl.drawArraysInstanced(
          gl.TRIANGLES,
          0,
          glCtx.dotVertexCount,
          insideMarkerCenters.length,
        );
      }

      // Pass 5: Position & occlude DOM Print Numbers ("01".."14")
      const navRect = navRef.current
        ?.querySelector<HTMLElement>(".pill-nav")
        ?.getBoundingClientRect();
      const capRect = captionRef.current?.getBoundingClientRect();
      const avoidRects = [navRect, capRect].filter((r): r is DOMRect =>
        Boolean(r),
      );

      for (let i = 0; i < n; i++) {
        const el = numbersRef.current[i];
        if (!el) continue;
        const p = m.prints[i];
        const centerX = printCenters[i];
        const angle = (centerX / Math.max(1, m.R)) * (1 - flat);
        const railAnchorX = centerX - p.width / 2 + 8 * m.U;
        const anchorPt = evalRailPoint(railAnchorX, k, m.R);
        const scr = projectToScreen(
          anchorPt.X,
          30 * m.U,
          anchorPt.Z,
          proj,
          view,
          m.W,
          m.H,
        );
        const nx = scr.x;
        const ny = scr.y - 8;

        // Check print own roll
        let ownRoll = 0;
        if (i !== s.openIndex) {
          const rank = s.openRanks[i];
          if (s.projAnim === "opening") {
            ownRoll = solveCubicBezier(
              0.86,
              0,
              0.07,
              1,
              clamp((projElapsed - 0.06 * rank) / 1.75, 0, 1),
            );
          } else if (s.projAnim === "open") ownRoll = 1;
          else if (s.projAnim === "closing") {
            ownRoll =
              1 -
              solveCubicBezier(
                0.65,
                0.04,
                0.4,
                1,
                clamp((projElapsed - (0.4 + 0.07 * rank)) / 2.0, 0, 1),
              );
          }
        }

        // Occlusion behind nearer front-facing prints
        let occTarget = 0;
        for (const box of s.frontScreenBounds) {
          if (box.idx === i) continue;
          const depthDiff = scr.depth - box.depth;
          if (depthDiff <= 4) continue;
          const dx = Math.max(box.minX - nx, 0, nx - box.maxX);
          const dy = Math.max(box.minY - ny, 0, ny - box.maxY);
          const insideDist =
            dx === 0 && dy === 0
              ? Math.min(
                  nx - box.minX,
                  box.maxX - nx,
                  ny - box.minY,
                  box.maxY - ny,
                )
              : -Math.hypot(dx, dy);
          const occ =
            smoothstep((insideDist + 6) / 16) *
            box.facing *
            clamp((depthDiff - 4) / 60, 0, 1);
          if (occ > occTarget) occTarget = occ;
        }
        s.numHidden[i] = approach(s.numHidden[i], occTarget, 11, 1 / 60);

        const outOfView =
          !scr.visible ||
          nx < -20 ||
          nx > m.W + 20 ||
          ny < -20 ||
          ny > m.H + 20;
        const touchesHud = avoidRects.some(
          (r) =>
            nx + 24 > r.left - 8 &&
            nx < r.right + 8 &&
            ny + 16 > r.top - 8 &&
            ny < r.bottom + 8,
        );

        const baseOp =
          (0.28 + 0.72 * smoothstep((Math.cos(angle) + 0.2) / 0.7)) *
          (1 - ownRoll) *
          (1 - s.numHidden[i]);
        const finalOp =
          outOfView || touchesHud || s.projAnim === "open" ? 0 : baseOp;

        el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
        el.style.opacity = finalOp.toFixed(3);
      }
    };

    const tick = (now: number) => {
      const frameDt = clamp((now - lastNow) / 1000, 1 / 240, 1 / 30);
      lastNow = now;
      const halfDt = frameDt * 0.5;
      stepSimulation(halfDt, now);
      stepSimulation(halfDt, now);
      drawScene(now);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", rebuildSize);
      mqMotion.removeEventListener("change", onMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      texturesRef.current.forEach((t) => glCtx.gl.deleteTexture(t.tex));
      texturesRef.current = [];
      glCtx.destroy();
      glCtxRef.current = null;
      visitorUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [embedded, loadTexturesFromSpecs, triggerCaptionChange]);

  // Point-in-quad helper for canvas click hit-testing
  const pointInPoly = (
    x: number,
    y: number,
    pts: { x: number; y: number }[],
  ) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].x;
      const yi = pts[i].y;
      const xj = pts[j].x;
      const yj = pts[j].y;
      const intersect =
        yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-6) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  };

  // Canvas interactions: wheel, drag, click, keyboard
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (e.ctrlKey) return; // Allow browser zoom
    const s = simRef.current;
    if (
      embedded &&
      s.projAnim === "closed" &&
      e.deltaY !== 0 &&
      Math.abs(e.deltaY) > Math.abs(e.deltaX)
    ) {
      return;
    }
    e.preventDefault();

    const now = performance.now();

    if (s.projAnim !== "closed") {
      closeProject(true);
      return;
    }

    if (now < s.wheelLockUntil) {
      s.wheelLockUntil = Math.max(s.wheelLockUntil, now + 250);
      return;
    }

    let dx = e.deltaX;
    let dy = e.deltaY;
    if (e.deltaMode === 1) {
      dx *= 33;
      dy *= 33;
    } else if (e.deltaMode === 2) {
      dx *= s.H;
      dy *= s.H;
    }

    const rawDelta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    const distPerPrint = distanceToNextPrint(s.posTarget, s.metrics);
    s.posTarget += rawDelta / distPerPrint;
    s.wheelSnapTimer = now + 160;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const s = simRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.pointerDown = true;
    s.dragging = false;
    s.downX = e.clientX;
    s.downY = e.clientY;
    s.startPosTarget = s.posTarget;
    s.startTiltDeg = s.tiltTargetDeg;
    s.startOpenSlideX = s.openSlideX;
    s.dragVelPrints = 0;
    s.lastDragTime = performance.now();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = simRef.current;
    if (!s.pointerDown) return;

    const dx = e.clientX - s.downX;
    const dy = e.clientY - s.downY;

    if (!s.dragging && Math.hypot(dx, dy) > 6) {
      s.dragging = true;
      s.dragKind = s.projAnim === "open" ? "open" : "ring";
      setIsDragging(true);
    }

    if (!s.dragging) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - s.lastDragTime) / 1000);
    s.lastDragTime = now;

    if (s.dragKind === "ring") {
      const distPerPrint = distanceToNextPrint(s.posTarget, s.metrics);
      const nextTarget = s.startPosTarget - dx / distPerPrint;
      s.dragVelPrints =
        0.6 * s.dragVelPrints + 0.4 * ((nextTarget - s.posTarget) / dt);
      s.posTarget = nextTarget;
      s.posGoal = nextTarget;
      s.tiltTargetDeg = clamp(s.startTiltDeg + dy * 0.28, -78, 84);
    } else if (s.dragKind === "open") {
      const openPrint = s.metrics.prints[s.openIndex];
      if (!openPrint) return;
      const openZoom =
        s.metrics.tier === "wide"
          ? Math.max(
              1,
              Math.min(
                (0.72 * s.H) / openPrint.height,
                (0.42 * s.W) / openPrint.width,
              ),
            )
          : 1;
      const centreX =
        s.metrics.tier === "wide"
          ? 0.27 * s.W
          : s.metrics.tier === "short"
            ? 0.235 * s.W
            : s.W / 2;
      const halfScaled = (openZoom * openPrint.width) / 2;
      const minSlide = (24 + halfScaled - centreX) / openZoom;
      const maxSlide = (s.W - 24 - halfScaled - centreX) / openZoom;
      s.openSlideX = clamp(
        s.startOpenSlideX + dx / openZoom,
        minSlide,
        maxSlide,
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = simRef.current;
    if (!s.pointerDown) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const wasDragging = s.dragging;
    const kind = s.dragKind;
    s.pointerDown = false;
    s.dragging = false;
    s.dragKind = "none";
    setIsDragging(false);

    if (wasDragging) {
      if (kind === "ring") {
        const speed = Math.abs(s.dragVelPrints);
        if (speed > 0.4) {
          const dir = Math.sign(s.dragVelPrints);
          const carried = s.posTarget + s.dragVelPrints * 0.3;
          let snapped = dir > 0 ? Math.ceil(carried) : Math.floor(carried);
          if (dir * (snapped - s.posTarget) < 0.14 * speed) {
            snapped += dir;
          }
          s.posTarget = snapped;
        } else {
          s.posTarget = Math.round(s.posTarget);
        }
      }
      return;
    }

    // Tap / Click behavior
    if (s.projAnim === "open" || s.projAnim === "opening") {
      closeProject(false);
      return;
    }

    // Hit-test front-facing prints (cosine >= 0.15)
    const canvasRect = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - canvasRect.left;
    const cy = e.clientY - canvasRect.top;
    const candidates = s.frontScreenBounds
      .filter((b) => b.cosAngle >= 0.15)
      .sort((a, b) => a.depth - b.depth);
    for (const box of candidates) {
      if (pointInPoly(cx, cy, box.pts)) {
        openProjectAt(box.idx);
        return;
      }
    }
  };

  const handlePointerCancel = () => {
    const s = simRef.current;
    s.pointerDown = false;
    s.dragging = false;
    s.dragKind = "none";
    setIsDragging(false);
  };

  // Global keyboard handler
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = simRef.current;
      const root = rootRef.current;
      if (
        embedded &&
        !root?.contains(document.activeElement) &&
        !root?.matches(":hover")
      ) {
        return;
      }
      const activeTag = document.activeElement?.tagName;
      const onButton = activeTag === "BUTTON";

      if (e.key === "Escape") {
        if (s.projAnim === "open" || s.projAnim === "opening") {
          e.preventDefault();
          closeProject(false);
        }
        return;
      }

      if (onButton && (e.key === "Enter" || e.key === " ")) {
        return; // Allow focused buttons to handle Enter/Space cleanly
      }

      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (s.projAnim === "open" || s.projAnim === "opening") {
          closeProject(false);
        } else {
          openProjectAt(frontIndexRef.current);
        }
        return;
      }

      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        if (s.projAnim === "open" || s.projAnim === "opening") {
          closeProject(false);
          return;
        }
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        if (s.reducedMotion) {
          s.posTarget += dir;
          s.posGoal = s.posTarget;
          s.pos = s.posTarget;
        } else {
          s.glides.push({
            startTime: performance.now(),
            duration: 1500,
            amount: dir,
            prevEval: 0,
          });
        }
        return;
      }

      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        if (s.projAnim !== "closed") return;
        e.preventDefault();
        const deltaDeg = e.key === "ArrowUp" ? -12 : 12;
        s.tiltTargetDeg = clamp(s.tiltTargetDeg + deltaDeg, -78, 84);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeProject, embedded, openProjectAt]);

  const activeCaptionPrint = specs[captionIndex] || specs[0];
  const activeOpenedPrint = specs[openedPrintIndex] || specs[0];
  const n = specs.length || 1;
  const thumbSlots = [0, 1, 2, 3].map(
    (offset) => (openedPrintIndex + offset) % n,
  );

  if (webglFailed) {
    return (
      <div className="ombry-root" data-theme={theme}>
        <p className="ombry-fallback">
          These prints need WebGL2. Please open the page in a current browser.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={`ombry-root${embedded ? " ombry-is-embedded" : ""}${projectOpen ? " is-project-open" : ""}`}
      data-theme={theme}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleVisitorFiles(e.dataTransfer.files);
      }}
    >
      <div className="ombry-stickers" aria-hidden="true">
        <span className="ombry-sticker ombry-sticker--figma" title="Figma">
          <SiFigma />
        </span>
        <span className="ombry-sticker ombry-sticker--spark" title="Creative spark">
          ✦
        </span>
        <span className="ombry-sticker ombry-sticker--react" title="React">
          <SiReact />
        </span>
        <span className="ombry-sticker ombry-sticker--palette" title="Graphic design">
          🎨
        </span>
        <span className="ombry-sticker ombry-sticker--framer" title="Framer">
          <SiFramer />
        </span>
      </div>

      {/* 1. WebGL2 Canvas */}
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label="A ring of photographs. Left and right arrows turn it, up and down tilt it, Enter opens the front print."
        className={`ombry-canvas${isDragging ? " is-dragging" : ""}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      />

      {/* 2. Print Numbers Layer */}
      <div className="ombry-numbers" aria-hidden="true">
        {specs.map((spec, idx) => (
          <span
            key={spec.id}
            ref={(el) => {
              numbersRef.current[idx] = el;
            }}
            data-ombry-tone={idx === frontIndex ? "ink" : "muted"}
            className={`ombry-num${idx === frontIndex ? " is-front" : ""}`}
          >
            {spec.no}
          </span>
        ))}
      </div>

      {/* 3. Project Section */}
      <section
        className="ombry-project"
        aria-label="Print project details"
        inert={!projectOpen}
      >
        <div ref={projectBodyRef} className="ombry-project-body">
          <div className="ombry-project-heading">
            <span className="ombry-mask">
              <span
                ref={(el) => {
                  projectLineRefs.current[0] = el;
                }}
                data-ombry-tone="muted"
                className="ombry-line ombry-project-no"
              >
                NO {activeOpenedPrint.no} / {String(n).padStart(2, "0")}
              </span>
            </span>
            <span className="ombry-mask">
              <span
                ref={(el) => {
                  projectLineRefs.current[1] = el;
                }}
                data-ombry-tone="ink"
                className="ombry-line ombry-project-title"
              >
                {activeOpenedPrint.title}
              </span>
            </span>
          </div>

          <dl className="ombry-project-facts">
            <dd className="ombry-mask" style={{ margin: 0 }}>
              <span
                ref={(el) => {
                  projectLineRefs.current[3] = el;
                }}
                data-ombry-tone="ink"
                className="ombry-line ombry-fact-val"
              >
                {activeOpenedPrint.story.series}
              </span>
            </dd>

            <dt className="ombry-mask">
              <span
                ref={(el) => {
                  projectLineRefs.current[4] = el;
                }}
                data-ombry-tone="muted"
                className="ombry-line ombry-fact-label"
              >
                MOOD
              </span>
            </dt>
            <dd className="ombry-mask" style={{ margin: 0 }}>
              <span
                ref={(el) => {
                  projectLineRefs.current[5] = el;
                }}
                data-ombry-tone="ink"
                className="ombry-line ombry-fact-val"
              >
                {activeOpenedPrint.story.mood}
              </span>
            </dd>

            <dt className="ombry-mask">
              <span
                ref={(el) => {
                  projectLineRefs.current[6] = el;
                }}
                data-ombry-tone="muted"
                className="ombry-line ombry-fact-label"
              >
                SHOT
              </span>
            </dt>
            <dd className="ombry-mask" style={{ margin: 0 }}>
              <span
                ref={(el) => {
                  projectLineRefs.current[7] = el;
                }}
                data-ombry-tone="ink"
                className="ombry-line ombry-fact-val"
              >
                {activeOpenedPrint.shot}
              </span>
            </dd>

            <dt className="ombry-mask">
              <span
                ref={(el) => {
                  projectLineRefs.current[8] = el;
                }}
                data-ombry-tone="muted"
                className="ombry-line ombry-fact-label"
              >
                WORK
              </span>
            </dt>
            <dd className="ombry-mask" style={{ margin: 0 }}>
              <span
                ref={(el) => {
                  projectLineRefs.current[9] = el;
                }}
                data-ombry-tone="ink"
                className="ombry-line ombry-fact-val"
              >
                {activeOpenedPrint.work}
              </span>
            </dd>
          </dl>

          <div className="ombry-project-note">
            {activeOpenedPrint.story.noteLines.map((line, i) => (
              <span key={i} className="ombry-mask">
                <span
                  ref={(el) => {
                    projectLineRefs.current[10 + i] = el;
                  }}
                  data-ombry-tone="ink"
                  className="ombry-line ombry-note-line"
                >
                  {line}
                </span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="ombry-project-back"
          onClick={() => closeProject(false)}
        >
          <span className="ombry-mask">
            <span
              ref={(el) => {
                projectLineRefs.current[13] = el;
              }}
              data-ombry-tone="ink"
              className="ombry-line"
            >
              RETURN TO PRINTS
            </span>
          </span>
        </button>
      </section>

      {/* 4. Thumbnail Row */}
      <div
        ref={thumbsRowRef}
        className="ombry-thumbs"
        inert={!projectOpen}
        aria-label="Related graphic print thumbnails"
      >
        {thumbSlots.map((photoIdx, slotIdx) => (
          <button
            key={slotIdx}
            ref={(el) => {
              thumbBtnsRef.current[slotIdx] = el;
            }}
            type="button"
            className={`ombry-thumb${wantedThumbSlot === slotIdx ? " is-wanted" : ""}`}
            style={{
              backgroundImage: `url("${thumbUrls[photoIdx] || specs[photoIdx]?.src}")`,
            }}
            aria-label={`View ${specs[photoIdx]?.title || "print"}`}
            onPointerEnter={() => {
              window.clearTimeout(simRef.current.hoverTimer);
              simRef.current.hoverTimer = window.setTimeout(() => {
                startInkSoak(photoIdx, slotIdx);
              }, 60);
            }}
            onPointerLeave={() => {
              window.clearTimeout(simRef.current.hoverTimer);
            }}
            onClick={() => {
              window.clearTimeout(simRef.current.hoverTimer);
              startInkSoak(photoIdx, slotIdx);
            }}
          />
        ))}
      </div>

      {/* 5. Navigation */}
      {/* <div ref={navRef} className="ombry-nav-host">
        <PillNav
          logo={<span className="ombry-pill-brand">SUNIL</span>}
          logoAlt="Sunil"
          logoHref="#"
          items={pillNavItems}
          theme={theme}
          onItemClick={(_item: unknown, index: number) => {
            if (index === 0) {
              handleToggleTheme();
            } else if (index === 1) {
              if (simRef.current.projAnim !== "closed") closeProject(false);
              simRef.current.tiltTargetDeg = 0;
            } else if (index === 2) {
              fileInputRef.current?.click();
            } else if (index === 3) {
              onExitPortfolio?.();
            }
          }}
          ariaLabel="Portfolio controls"
        />
      </div> */}

      {/* 6. Caption */}
      <div ref={captionRef} className="ombry-caption" aria-live="polite">
        <span data-ombry-tone="ink" className="ombry-counter">
          {activeCaptionPrint.no} / {String(n).padStart(2, "0")}
        </span>
        <span className="ombry-caption-title-wrap">
          <span
            ref={captionTitleRef}
            data-ombry-tone="ink"
            className="ombry-caption-title"
          >
            {activeCaptionPrint.title}
          </span>
        </span>
      </div>

      {/* 7. Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="ombry-file-input"
        onChange={(e) => {
          handleVisitorFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
