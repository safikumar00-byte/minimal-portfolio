"use client";

import * as React from "react";
import ArjunaButton from "@/components/portfolio/ArjunaButton";
import "./OfflinePortfolioFooter.css";

const CLIP_1080P =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/abdab52e-bb1b-477d-ae7c-26c5f8915433.mp4";
const CLIP_720P =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/15017aa7-135b-471f-a8a1-42a208bc61b2.mp4";
const POSTER_URL =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/af6deff1-d678-4dc6-ae24-2880b16cdb20.jpg";

const CLIP_W = 1920;
const CLIP_H = 1080;
const SCREEN_RECT = { x1: 806, y1: 505, x2: 1077, y2: 724 };
const CRT_POINT = { x: 945, y: 594 };

const SOCIAL_LINKS = [
  { label: "Email", href: "mailto:vsunilkumarvzg@gmail.com", external: false },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sunilkumarvzg/",
    external: true,
  },
  { label: "Behance", href: "https://www.behance.net/8fc59bee", external: true },
];

type ScenePhase = "idle-wait" | "booting" | "online" | "turning-off" | "offline";

interface StarGlint {
  nx: number;
  ny: number;
  size: number;
  speed: number;
  phase: number;
  threshold: number;
}

const STAR_GLINTS: StarGlint[] = Array.from({ length: 22 }, (_, i) => {
  // Deterministic organic distribution across sky region (upper 46% of viewport)
  const seedA = Math.sin((i + 1) * 12.9898) * 43758.5453;
  const seedB = Math.sin((i + 1) * 78.233) * 19341.231;
  const seedC = Math.sin((i + 1) * 45.164) * 31942.177;
  const frac = (v: number) => v - Math.floor(v);
  return {
    nx: 0.06 + frac(seedA) * 0.88,
    ny: 0.05 + frac(seedB) * 0.36,
    size: 2.2 + frac(seedC) * 3.1,
    speed: 1.4 + frac(seedA + seedB) * 2.1,
    phase: frac(seedB + seedC) * Math.PI * 2,
    // First 10 appear immediately online; remaining 12 fade in as night falls
    threshold: i < 10 ? 0 : (i - 9) / 13,
  };
});

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  const inner = radius * 0.18;
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner, -inner, radius, 0);
  ctx.quadraticCurveTo(inner, inner, 0, radius);
  ctx.quadraticCurveTo(-inner, inner, -radius, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export default function OfflinePortfolioFooter() {
  const footerRef = React.useRef<HTMLElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const overlayCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const skyCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const powerORef = React.useRef<HTMLSpanElement>(null);

  const [entered, setEntered] = React.useState(false);
  const [videoReady, setVideoReady] = React.useState(false);
  const [isOnline, setIsOnline] = React.useState(true);
  const [clipSrc, setClipSrc] = React.useState<string | null>(null);

  const phaseRef = React.useRef<ScenePhase>("idle-wait");
  const reducedMotionRef = React.useRef(false);
  const dotFlightRef = React.useRef<{
    active: boolean;
    launchedForCycle: boolean;
    startTime: number;
    duration: number;
    p0: { x: number; y: number };
    p1: { x: number; y: number };
    p2: { x: number; y: number };
  }>({
    active: false,
    launchedForCycle: false,
    startTime: 0,
    duration: 780,
    p0: { x: 0, y: 0 },
    p1: { x: 0, y: 0 },
    p2: { x: 0, y: 0 },
  });
  const litRef = React.useRef<{ active: boolean; startTime: number }>({
    active: false,
    startTime: 0,
  });

  // Select 720p vs 1080p clip and subscribe to reduced motion
  React.useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mqMotion.matches;

    const pickSrc = () => {
      if (mqMotion.matches) {
        setClipSrc(null);
        return;
      }
      setClipSrc(window.innerWidth <= 900 ? CLIP_720P : CLIP_1080P);
    };

    pickSrc();

    const onMotionChange = () => {
      reducedMotionRef.current = mqMotion.matches;
      pickSrc();
    };
    const onResize = () => {
      if (!mqMotion.matches) {
        const next = window.innerWidth <= 900 ? CLIP_720P : CLIP_1080P;
        setClipSrc((prev) => (prev === next ? prev : next));
      }
    };

    mqMotion.addEventListener("change", onMotionChange);
    window.addEventListener("resize", onResize);
    return () => {
      mqMotion.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Arrival observer at 35% visibility
  React.useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    if (reducedMotionRef.current) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setEntered(true);
          observer.disconnect();

          const video = videoRef.current;
          if (video && phaseRef.current === "idle-wait") {
            phaseRef.current = "booting";
            if (video.readyState >= 1) {
              video.currentTime = 0.6;
              void video.play().catch(() => {});
            }
          }
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, [clipSrc]);

  // Compute video cover-mapping transform relative to the footer
  const getClipToFooterCoords = React.useCallback((cx: number, cy: number) => {
    const footer = footerRef.current;
    const video = videoRef.current;
    if (!footer || !video) return { x: 0, y: 0 };

    const fRect = footer.getBoundingClientRect();
    const vRect = video.getBoundingClientRect();
    const scale = Math.max(vRect.width / CLIP_W, vRect.height / CLIP_H);
    const drawW = CLIP_W * scale;
    const drawH = CLIP_H * scale;
    const offsetX = vRect.left - fRect.left + (vRect.width - drawW) / 2;
    const offsetY = vRect.top - fRect.top + (vRect.height - drawH);

    return {
      x: offsetX + cx * scale,
      y: offsetY + cy * scale,
    };
  }, []);

  // Main RAF render loop for scanline, sky glints, flying dot, halo decay & mobile sky canvas
  React.useEffect(() => {
    let rafId = 0;
    let canvasTainted = false;

    const frame = (now: number) => {
      const footer = footerRef.current;
      const video = videoRef.current;
      const overlay = overlayCanvasRef.current;
      const skyCanvas = skyCanvasRef.current;

      if (footer && overlay) {
        const w = footer.clientWidth;
        const h = footer.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        if (
          overlay.width !== Math.round(w * dpr) ||
          overlay.height !== Math.round(h * dpr)
        ) {
          overlay.width = Math.round(w * dpr);
          overlay.height = Math.round(h * dpr);
        }

        const ctx = overlay.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          const clipTime = video ? video.currentTime : 0;

          // Monitor timeline transitions
          if (video && !reducedMotionRef.current) {
            if (phaseRef.current === "booting" && clipTime >= 2.3) {
              video.pause();
              video.currentTime = 2.3;
              phaseRef.current = "online";
            } else if (phaseRef.current === "turning-off") {
              if (clipTime >= 4.72 && !dotFlightRef.current.launchedForCycle) {
                dotFlightRef.current.launchedForCycle = true;
                const startPt = getClipToFooterCoords(CRT_POINT.x, CRT_POINT.y);
                const oEl = powerORef.current;
                const fRect = footer.getBoundingClientRect();
                const oRect = oEl?.getBoundingClientRect();
                const endPt = oRect
                  ? {
                      x: oRect.left - fRect.left + oRect.width / 2,
                      y: oRect.top - fRect.top + oRect.height * 0.48,
                    }
                  : { x: 140, y: 120 };
                // Quadratic control point curving up and left toward the power-o
                const ctrlPt = {
                  x: Math.min(startPt.x, endPt.x) + Math.abs(startPt.x - endPt.x) * 0.25,
                  y: Math.min(startPt.y, endPt.y) - Math.max(80, (startPt.y - endPt.y) * 0.32),
                };
                dotFlightRef.current.active = true;
                dotFlightRef.current.startTime = now;
                dotFlightRef.current.p0 = startPt;
                dotFlightRef.current.p1 = ctrlPt;
                dotFlightRef.current.p2 = endPt;
              }
              if (video.ended || clipTime >= 4.94) {
                video.pause();
                phaseRef.current = "offline";
              }
            }
          }

          // 1. Scanline shimmer over CRT glass while online
          const isScreenLit =
            !reducedMotionRef.current &&
            (phaseRef.current === "online" ||
              (phaseRef.current === "booting" && clipTime >= 1.6) ||
              (phaseRef.current === "turning-off" && clipTime < 4.46));

          if (isScreenLit) {
            const topLeft = getClipToFooterCoords(SCREEN_RECT.x1, SCREEN_RECT.y1);
            const botRight = getClipToFooterCoords(SCREEN_RECT.x2, SCREEN_RECT.y2);
            const sw = Math.max(0, botRight.x - topLeft.x);
            const sh = Math.max(0, botRight.y - topLeft.y);

            if (sw > 4 && sh > 4) {
              const cycle = ((now % 1800) / 1800);
              const bandH = Math.min(52, sh * 0.45);
              const bandY = topLeft.y - bandH + cycle * (sh + bandH * 2);
              const flicker = 0.85 + 0.15 * Math.sin(now * 0.045);

              ctx.save();
              ctx.beginPath();
              ctx.rect(topLeft.x, topLeft.y, sw, sh);
              ctx.clip();

              const grad = ctx.createLinearGradient(0, bandY, 0, bandY + bandH);
              grad.addColorStop(0, "rgba(255, 255, 255, 0)");
              grad.addColorStop(
                0.5,
                `rgba(255, 255, 255, ${(0.1 * flicker).toFixed(3)})`,
              );
              grad.addColorStop(1, "rgba(255, 255, 255, 0)");
              ctx.fillStyle = grad;
              ctx.fillRect(topLeft.x, bandY, sw, bandH);
              ctx.restore();
            }
          }

          // 2. Four-point star glints in sky (~10 day/online, grows to ~22 toward night)
          const nightProgress = Math.max(
            0,
            Math.min(1, (clipTime - 2.7) / (4.4 - 2.7)),
          );
          for (const star of STAR_GLINTS) {
            if (nightProgress < star.threshold) continue;
            const reveal =
              star.threshold === 0
                ? 1
                : Math.min(1, (nightProgress - star.threshold) * 3.5);
            const twinkle = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.001 * star.speed + star.phase), 2);
            const baseOpacity = star.threshold === 0 ? 0.32 + nightProgress * 0.5 : 0.78;
            drawFourPointStar(
              ctx,
              star.nx * w,
              star.ny * h,
              star.size * (0.75 + 0.35 * twinkle),
              twinkle * reveal * baseOpacity,
            );
          }

          // 3. Flying glowing dot from CRT center to power-o
          if (dotFlightRef.current.active) {
            const elapsed = now - dotFlightRef.current.startTime;
            const rawT = elapsed / dotFlightRef.current.duration;
            if (rawT >= 1) {
              dotFlightRef.current.active = false;
              litRef.current = { active: true, startTime: now };
            } else {
              const t = easeInOutCubic(rawT);
              const inv = 1 - t;
              const { p0, p1, p2 } = dotFlightRef.current;
              const dx = inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x;
              const dy = inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y;

              // Core swells smoothly mid-flight then shrinks into the button
              const swell = Math.sin(t * Math.PI);
              const coreR = 2.4 + swell * 3.2;
              const bloomR = coreR * 6;

              const bloom = ctx.createRadialGradient(dx, dy, 0, dx, dy, bloomR);
              bloom.addColorStop(0, "rgba(255, 255, 255, 1)");
              bloom.addColorStop(0.22, "rgba(255, 255, 255, 0.72)");
              bloom.addColorStop(0.55, "rgba(210, 232, 255, 0.22)");
              bloom.addColorStop(1, "rgba(210, 232, 255, 0)");

              ctx.fillStyle = bloom;
              ctx.beginPath();
              ctx.arc(dx, dy, bloomR, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.arc(dx, dy, coreR, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 4. Power-o landing halo glow (--lit from 0.9 to 0 over 0.9s)
          if (litRef.current.active) {
            const litElapsed = (now - litRef.current.startTime) / 900;
            if (litElapsed >= 1) {
              litRef.current.active = false;
              footer.style.setProperty("--lit", "0");
            } else {
              const decay = 0.9 * (1 - litElapsed) * (1 - litElapsed);
              footer.style.setProperty("--lit", decay.toFixed(3));
            }
          }

          // 5. Phone sky canvas (paints top rows of clip behind text on <= 760px)
          if (skyCanvas && window.innerWidth <= 760) {
            const sw = skyCanvas.clientWidth || w;
            const sh = skyCanvas.clientHeight || h;
            if (skyCanvas.width !== sw || skyCanvas.height !== sh) {
              skyCanvas.width = sw;
              skyCanvas.height = sh;
            }
            const sCtx = skyCanvas.getContext("2d");
            if (sCtx) {
              let drewVideo = false;
              if (video && video.readyState >= 2 && !canvasTainted && video.videoWidth > 0) {
                try {
                  sCtx.drawImage(
                    video,
                    0,
                    0,
                    video.videoWidth,
                    Math.max(12, Math.round(video.videoHeight * 0.12)),
                    0,
                    0,
                    sw,
                    sh,
                  );
                  drewVideo = true;
                } catch {
                  canvasTainted = true;
                }
              }
              if (!drewVideo) {
                // Smooth colour fallback synced to day -> dusk -> night timeline
                const duskT = Math.max(0, Math.min(1, (clipTime - 2.7) / 0.85));
                const nightT = Math.max(0, Math.min(1, (clipTime - 3.55) / 0.85));
                const dayTop: [number, number, number] = [62, 128, 206];
                const duskTop: [number, number, number] = [66, 62, 108];
                const nightTop: [number, number, number] = [10, 18, 36];
                const dayMid: [number, number, number] = [132, 184, 232];
                const duskMid: [number, number, number] = [180, 108, 92];
                const nightMid: [number, number, number] = [18, 31, 56];

                const topC =
                  nightT > 0
                    ? lerpColor(duskTop, nightTop, nightT)
                    : lerpColor(dayTop, duskTop, duskT);
                const midC =
                  nightT > 0
                    ? lerpColor(duskMid, nightMid, nightT)
                    : lerpColor(dayMid, duskMid, duskT);

                const sg = sCtx.createLinearGradient(0, 0, 0, sh);
                sg.addColorStop(0, topC);
                sg.addColorStop(1, midC);
                sCtx.fillStyle = sg;
                sCtx.fillRect(0, 0, sw, sh);
              }
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [getClipToFooterCoords]);

  const handlePowerToggle = () => {
    if (reducedMotionRef.current) return;
    const video = videoRef.current;
    if (!video) return;

    // Ignore clicks during switch-off
    if (phaseRef.current === "turning-off") return;

    if (isOnline) {
      // Online -> Offline
      phaseRef.current = "turning-off";
      dotFlightRef.current.launchedForCycle = false;
      dotFlightRef.current.active = false;
      setIsOnline(false);
      video.currentTime = Math.max(2.3, video.currentTime);
      void video.play().catch(() => {});
    } else {
      // Offline -> Back Online
      phaseRef.current = "booting";
      dotFlightRef.current.launchedForCycle = false;
      dotFlightRef.current.active = false;
      litRef.current.active = false;
      footerRef.current?.style.setProperty("--lit", "0");
      setIsOnline(true);
      video.currentTime = 0.6;
      void video.play().catch(() => {});
    }
  };

  return (
    <footer
      ref={footerRef}
      className={`offline-footer${entered ? " is-entered" : ""}`}
      aria-label="Portfolio footer"
    >
      {/* Mobile sky gradient/blur extension canvas */}
      <canvas ref={skyCanvasRef} className="offline-sky-canvas" aria-hidden="true" />

      {/* Locked-off vintage computer on grassy hill scene */}
      <div className="offline-media-stage" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={POSTER_URL} alt="" className="offline-poster" />
        {clipSrc && (
          <video
            ref={videoRef}
            src={clipSrc}
            poster={POSTER_URL}
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const video = e.currentTarget;
              if (phaseRef.current === "booting" && video.currentTime < 0.55) {
                video.currentTime = 0.6;
                void video.play().catch(() => {});
              }
            }}
            onCanPlay={() => setVideoReady(true)}
            className={`offline-video${videoReady ? " is-ready" : ""}`}
          />
        )}
      </div>

      {/* Soft dark tint on top 38% */}
      <div className="offline-top-tint" aria-hidden="true" />

      {/* Interactive Web/2D Canvas Overlay: scanline, glints & flying dot */}
      <canvas ref={overlayCanvasRef} className="offline-overlay-canvas" aria-hidden="true" />

      {/* Editorial Grid: Large Creative Name + Power-O Wordmark + Social Links */}
      <div className="offline-grid">
        <div className="offline-brand-col">
          <span
            className="offline-hero-name offline-rise"
            style={{ "--rise-delay": "0ms" } as React.CSSProperties}
          >
            Sunil Kumar Reddy
          </span>

          <button
            type="button"
            className="offline-wordmark-btn offline-rise"
            style={{ "--rise-delay": "60ms" } as React.CSSProperties}
            aria-pressed={!isOnline}
            aria-label={
              isOnline
                ? "Power off portfolio scene (go offline)"
                : "Power on portfolio scene (go back online)"
            }
            onClick={handlePowerToggle}
          >
            <span className="offline-wordmark-row">
              <span ref={powerORef} className="offline-power-o-wrap">
                <span className="offline-power-o-halo-ring" aria-hidden="true" />
                <svg
                  viewBox="0 0 50 62"
                  className="offline-power-o"
                  aria-hidden="true"
                >
                  <g className="offline-power-o-glow">
                    <path d="M14.2 22.6 A19 19 0 1 0 35.8 22.6" />
                    <path d="M25 6.5 V33" />
                  </g>
                  <path d="M14.2 22.6 A19 19 0 1 0 35.8 22.6" />
                  <path d="M25 6.5 V33" />
                </svg>
              </span>
              <span>ffline</span>
            </span>
            <span className="offline-status-hint">
              {isOnline ? "Log off" : "Power on"}
            </span>
          </button>

          <p
            className="offline-tagline offline-rise"
            style={{ "--rise-delay": "120ms" } as React.CSSProperties}
          >
            Everything crafted across interfaces, brands &amp; code before I finally log off.
          </p>

          <p
            className="offline-copyright offline-rise"
            style={{ "--rise-delay": "180ms" } as React.CSSProperties}
          >
            © 2026 Sunil Kumar Reddy. All rights reserved.
          </p>
        </div>

        {/* Minimal Social Links Column (Nav links intentionally removed) */}
        <div className="offline-social-col">
          <ArjunaButton
            href="mailto:vsunilkumarvzg@gmail.com"
            label="LET'S TALK"
            className="offline-footer-cta"
          />
          <h2
            className="offline-col-heading offline-rise"
            style={{ "--rise-delay": "120ms" } as React.CSSProperties}
          >
            Socials
          </h2>
          <ul className="offline-social-list">
            {SOCIAL_LINKS.map((link, idx) => (
              <li
                key={link.label}
                className="offline-rise"
                style={
                  {
                    "--rise-delay": `${180 + idx * 60}ms`,
                  } as React.CSSProperties
                }
              >
                <a
                  href={link.href}
                  className="offline-link"
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noreferrer" : undefined}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
