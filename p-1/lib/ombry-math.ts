export type LayoutTier = "wide" | "short" | "tall";

export interface PrintStory {
  series: string;
  mood: string;
  noteLines: [string, string, string];
}

export interface RingPrintSpec {
  id: string;
  no: string; // "01" .. "14"
  title: string;
  src: string;
  baseWidth: number;
  baseHeight: number;
  gapAfter: number;
  keepX: number;
  keepY: number;
  placeholderHex: string;
  paperBorder: boolean;
  shot: string;
  work: string;
  story: PrintStory;
}

export interface ComputedPrint extends RingPrintSpec {
  index: number;
  width: number;
  height: number;
  gap: number;
  railCenter: number;
}

export interface RingMetrics {
  W: number;
  H: number;
  tier: LayoutTier;
  S: number;
  H0: number;
  U: number;
  D: number;
  circumference: number;
  R: number;
  prints: ComputedPrint[];
}

export const PORTFOLIO_RING_PRINTS: RingPrintSpec[] = [
  {
    id: "gd-01",
    no: "01",
    title: "Europe & UK",
    src: "/graphic_designs/ani_visa_services/webp/ani_1.webp",
    baseWidth: 280,
    baseHeight: 350,
    gapAfter: 72,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#1e5ba8",
    paperBorder: false,
    shot: "2026",
    work: "Brand & campaign",
    story: {
      series: "ANI Visa Services",
      mood: "Skyline blue",
      noteLines: [
        "Summer departure key visual built for",
        "European tourist routes, structured checklists,",
        "and clear instant consultation calls.",
      ],
    },
  },
  {
    id: "gd-02",
    no: "02",
    title: "Global Visas",
    src: "/graphic_designs/ani_visa_services/webp/ani_4.webp",
    baseWidth: 336,
    baseHeight: 420,
    gapAfter: 56,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#204378",
    paperBorder: false,
    shot: "2025",
    work: "Brand & campaign",
    story: {
      series: "ANI Visa Services",
      mood: "Structured cards",
      noteLines: [
        "Social creative balancing destination cues",
        "with crisp documentation bullets and",
        "direct mobile booking conversion.",
      ],
    },
  },
  {
    id: "gd-03",
    no: "03",
    title: "Singapore Escape",
    src: "/graphic_designs/travellersBridge/webp/travellers_bridge_1.webp",
    baseWidth: 272,
    baseHeight: 340,
    gapAfter: 20,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#1b456d",
    paperBorder: false,
    shot: "2024",
    work: "Brand & campaign",
    story: {
      series: "Travellers Bridge",
      mood: "Coastal azure",
      noteLines: [
        "Editorial travel flyer pairing serif headline",
        "contrast over Marina Bay architecture with",
        "tiered luxury and premium pricing cards.",
      ],
    },
  },
  {
    id: "gd-04",
    no: "04",
    title: "Holiday Route",
    src: "/graphic_designs/travellersBridge/webp/travellers_bridge_3.webp",
    baseWidth: 296,
    baseHeight: 370,
    gapAfter: 36,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#2a4258",
    paperBorder: true,
    shot: "2026",
    work: "Brand & campaign",
    story: {
      series: "Travellers Bridge",
      mood: "Paper framed",
      noteLines: [
        "Packaged itinerary visual framing landmarks,",
        "concise inclusions, and seasonal travel dates",
        "within an editorial paper margin.",
      ],
    },
  },
  {
    id: "gd-05",
    no: "05",
    title: "Brand Presence",
    src: "/graphic_designs/tristoneCarouselBanners/webp/tristone_creations_1.webp",
    baseWidth: 278,
    baseHeight: 370,
    gapAfter: 68,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#153d2e",
    paperBorder: false,
    shot: "2025",
    work: "Brand & campaign",
    story: {
      series: "Tristone Creations",
      mood: "Electric lime",
      noteLines: [
        "Three-dimensional social banner blending",
        "sharp grid geometry with playful floating",
        "icons and bold agency wordmarks.",
      ],
    },
  },
  {
    id: "gd-06",
    no: "06",
    title: "Digital Growth",
    src: "/graphic_designs/tristoneCarouselBanners/webp/tristone_creations_3.webp",
    baseWidth: 300,
    baseHeight: 400,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#1f3d32",
    paperBorder: false,
    shot: "2024",
    work: "Brand & campaign",
    story: {
      series: "Tristone Creations",
      mood: "Grid & depth",
      noteLines: [
        "Modular carousel cover designed for high-scroll",
        "legibility, pairing neo-grotesque headlines",
        "with crisp lime accents.",
      ],
    },
  },
  {
    id: "gd-07",
    no: "07",
    title: "Nortiqa Profile",
    src: "/graphic_designs/nortiqa/webp/nortiqa_1.webp",
    baseWidth: 284,
    baseHeight: 402,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#1d3768",
    paperBorder: false,
    shot: "2026",
    work: "Brand & campaign",
    story: {
      series: "Nortiqa",
      mood: "Architectural sun",
      noteLines: [
        "Corporate destination management brochure",
        "combining crisp white negative space with",
        "saturated Gulf resort silhouettes.",
      ],
    },
  },
  {
    id: "gd-08",
    no: "08",
    title: "Desert Horizon",
    src: "/graphic_designs/nortiqa/webp/nortiqa_4.webp",
    baseWidth: 256,
    baseHeight: 362,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#3a3552",
    paperBorder: false,
    shot: "2025",
    work: "Brand & campaign",
    story: {
      series: "Nortiqa",
      mood: "Warm print",
      noteLines: [
        "Multi-spread company profile layout balancing",
        "editorial typography grids with full-bleed",
        "hospitality photography.",
      ],
    },
  },
  {
    id: "gd-09",
    no: "09",
    title: "Newcastle Intake",
    src: "/graphic_designs/studentCare/webp/studnet_care_1.webp",
    baseWidth: 344,
    baseHeight: 430,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#1c4a8d",
    paperBorder: false,
    shot: "2024",
    work: "Brand & campaign",
    story: {
      series: "Student Care",
      mood: "Academic crest",
      noteLines: [
        "UK September intake poster organizing tuition",
        "tiers, scholarship caps, and rapid offer",
        "timelines into a clean hierarchy.",
      ],
    },
  },
  {
    id: "gd-10",
    no: "10",
    title: "Campus Pathway",
    src: "/graphic_designs/studentCare/webp/studnet_care_6.webp",
    baseWidth: 308,
    baseHeight: 385,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#263c5e",
    paperBorder: false,
    shot: "2026",
    work: "Brand & campaign",
    story: {
      series: "Student Care",
      mood: "University campaign",
      noteLines: [
        "Admission social card built around clarity,",
        "pairing clean institutional badges with bold",
        "eligibility highlights.",
      ],
    },
  },
  {
    id: "gd-11",
    no: "11",
    title: "Abroad Advising",
    src: "/graphic_designs/studentCare/webp/studnet_care_12.webp",
    baseWidth: 332,
    baseHeight: 415,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#2b456b",
    paperBorder: true,
    shot: "2025",
    work: "Brand & campaign",
    story: {
      series: "Student Care",
      mood: "Editorial border",
      noteLines: [
        "Structured guidance visual framed in paper",
        "margins for international university fairs",
        "and digital student outreach.",
      ],
    },
  },
  {
    id: "gd-12",
    no: "12",
    title: "Placement Wrap",
    src: "/graphic_designs/inights_carousel/webp/insights_carousel_1.webp",
    baseWidth: 364,
    baseHeight: 364,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#0f2e3a",
    paperBorder: false,
    shot: "2024",
    work: "Brand & campaign",
    story: {
      series: "Placement Insights",
      mood: "Dark cyan",
      noteLines: [
        "Year-end recruitment data carousel cover,",
        "pairing tactile paper grain textures with",
        "high-contrast cyan metric pills.",
      ],
    },
  },
  {
    id: "gd-13",
    no: "13",
    title: "Hiring Metrics",
    src: "/graphic_designs/inights_carousel/webp/insights_carousel_5.webp",
    baseWidth: 392,
    baseHeight: 392,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#122a36",
    paperBorder: false,
    shot: "2026",
    work: "Brand & campaign",
    story: {
      series: "Placement Insights",
      mood: "Modular data",
      noteLines: [
        "Editorial swipe card distilling placement",
        "benchmarks and top hired roles across regional",
        "technology employers.",
      ],
    },
  },
  {
    id: "gd-14",
    no: "14",
    title: "Agri-Drone Offer",
    src: "/graphic_designs/QuantHexa/webp/quantHexa_1.webp",
    baseWidth: 312,
    baseHeight: 390,
    gapAfter: 48,
    keepX: 0.5,
    keepY: 0.5,
    placeholderHex: "#183322",
    paperBorder: false,
    shot: "2025",
    work: "Brand & campaign",
    story: {
      series: "QuantHexa",
      mood: "Deep emerald",
      noteLines: [
        "Technical product promotion spotlighting",
        "DGCA-certified precision agriculture drones,",
        "battery specs, and seasonal pricing.",
      ],
    },
  },
];

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function approach(
  current: number,
  target: number,
  rate: number,
  dt: number,
): number {
  if (dt <= 0) return current;
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

/**
 * Solves a standard CSS cubic-bezier(x1, y1, x2, y2) for x in [0, 1].
 */
export function solveCubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x: number,
): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  // Newton-Raphson first
  let t = x;
  for (let i = 0; i < 8; i++) {
    const err = sampleX(t) - x;
    if (Math.abs(err) < 1e-6) return sampleY(t);
    const dx = sampleDX(t);
    if (Math.abs(dx) < 1e-6) break;
    t -= err / dx;
  }

  // Fallback bisection
  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 16; i++) {
    const cur = sampleX(t);
    if (Math.abs(cur - x) < 1e-6) break;
    if (cur < x) lo = t;
    else hi = t;
    t = 0.5 * (lo + hi);
  }
  return sampleY(t);
}

export function computeTier(W: number, H: number): LayoutTier {
  if (W / Math.max(1, H) <= 1.05) return "tall";
  if (H <= 520 || W <= 860) return "short";
  return "wide";
}

export function computeScale(W: number, H: number, tier: LayoutTier): number {
  if (tier === "tall") {
    return Math.min((0.46 * H) / 504, W / 430);
  }
  return Math.min(W / 1180, Math.min(0.56 * H, Math.max(560, 0.315 * W)) / 504);
}

export function buildRingMetrics(
  W: number,
  H: number,
  specs: RingPrintSpec[],
  isVisitorPhotos = false,
): RingMetrics {
  const safeW = Math.max(1, W);
  const safeH = Math.max(1, H);
  const tier = computeTier(safeW, safeH);
  const S = computeScale(safeW, safeH, tier);
  const H0 = 504 * S;
  const U = Math.max(S, 0.68);
  const D = safeH / 2 / Math.tan((15 * Math.PI) / 180);

  const heightCycle = [1, 0.74, 0.88, 0.66, 0.82];
  let running = 0;
  const rawPrints: ComputedPrint[] = specs.map((spec, idx) => {
    let w: number;
    let h: number;
    let gap: number;

    if (isVisitorPhotos) {
      h = Math.round((H0 * heightCycle[idx % heightCycle.length]) / 4) * 4;
      const ratio = spec.baseWidth / Math.max(1, spec.baseHeight);
      const clampedRatio = clamp(ratio, 0.68, 1.5);
      w = Math.min(
        Math.round((h * clampedRatio) / 8) * 8,
        Math.round((safeW * 0.7) / 8) * 8,
      );
      gap = 32;
    } else {
      w = spec.baseWidth * S;
      h = spec.baseHeight * S;
      gap = spec.gapAfter * S;
    }

    const railCenter = running + w / 2;
    running += w + gap;

    return {
      ...spec,
      index: idx,
      width: w,
      height: h,
      gap,
      railCenter,
    };
  });

  const minCircumference = 2 * Math.PI * 420 * S;
  const circumference = Math.max(running, minCircumference);
  // If extra slack exists up to minCircumference, add remainder evenly to gaps so spacing feels uniform
  if (running < circumference && rawPrints.length > 0) {
    const extra = (circumference - running) / rawPrints.length;
    let cur = 0;
    for (const p of rawPrints) {
      p.gap += extra;
      p.railCenter = cur + p.width / 2;
      cur += p.width + p.gap;
    }
  }

  const R = circumference / (2 * Math.PI);

  return {
    W: safeW,
    H: safeH,
    tier,
    S,
    H0,
    U,
    D,
    circumference,
    R,
    prints: rawPrints,
  };
}

/**
 * Convert continuous ring position (1 unit = 1 print) into continuous pixels along the rail.
 */
export function ringPosToPx(pos: number, metrics: RingMetrics): number {
  const { prints, circumference } = metrics;
  const n = prints.length;
  if (n === 0) return 0;

  const lap = Math.floor(pos / n);
  const local = pos - lap * n; // [0, n)
  const i0 = Math.floor(local) % n;
  const i1 = (i0 + 1) % n;
  const frac = local - Math.floor(local);

  const c0 = prints[i0].railCenter;
  const c1 = i1 === 0 ? prints[0].railCenter + circumference : prints[i1].railCenter;
  return lap * circumference + c0 + (c1 - c0) * frac;
}

/** Distance from print i to print i+1 in pixels along the rail. */
export function distanceToNextPrint(pos: number, metrics: RingMetrics): number {
  const { prints, circumference } = metrics;
  const n = prints.length;
  if (n <= 1) return circumference || 1;
  const idx = ((Math.round(pos) % n) + n) % n;
  const nextIdx = (idx + 1) % n;
  const c0 = prints[idx].railCenter;
  const c1 =
    nextIdx === 0 ? prints[0].railCenter + circumference : prints[nextIdx].railCenter;
  return Math.max(1, c1 - c0);
}

/**Shortest modular delta along the ring in print units ([-n/2, n/2]). */
export function shortestPrintDelta(from: number, toIndex: number, count: number): number {
  if (count <= 0) return 0;
  const mod = ((toIndex - from) % count + count) % count;
  return mod > count / 2 ? mod - count : mod;
}

/** Point + outward normal on curved/straightened rail at distance x along rail. */
export function evalRailPoint(
  x: number,
  k: number,
  R: number,
): { X: number; Z: number; nx: number; nz: number } {
  if (Math.abs(k) < 1e-6) {
    return { X: x, Z: R, nx: 0, nz: 1 };
  }
  const theta = k * x;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const halfSin = Math.sin(theta * 0.5);
  return {
    X: sinT / k,
    Z: R - (2 * halfSin * halfSin) / k,
    nx: sinT,
    nz: cosT,
  };
}

export function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return [r, g, b];
}
