export type GraphicDesignCategoryId =
  | "all"
  | "ani-visa"
  | "travellers-bridge"
  | "tristone-banners"
  | "nortiqa"
  | "student-care"
  | "insights-carousel"
  | "quanthexa";

export interface GraphicDesignCategory {
  id: Exclude<GraphicDesignCategoryId, "all">;
  label: string;
  subtitle: string;
  year: string;
  count: number;
}

export interface GraphicDesignItem {
  id: string;
  src: string;
  title: string;
  categoryId: Exclude<GraphicDesignCategoryId, "all">;
  categoryLabel: string;
  year: string;
  sequence: number;
}

export const GRAPHIC_DESIGN_CATEGORIES: GraphicDesignCategory[] = [
  {
    id: "ani-visa",
    label: "ANI Visa Services",
    subtitle: "Global Visa & Travel Social Creatives",
    year: "2025",
    count: 9,
  },
  {
    id: "travellers-bridge",
    label: "Travellers Bridge",
    subtitle: "Holiday Packages & Destination Flyers",
    year: "2025",
    count: 11,
  },
  {
    id: "tristone-banners",
    label: "Tristone Creations",
    subtitle: "3D Social Banners & Agency Campaigns",
    year: "2025",
    count: 5,
  },
  {
    id: "nortiqa",
    label: "Nortiqa",
    subtitle: "Travel & Tourism Brand Identity Suite",
    year: "2023",
    count: 11,
  },
  {
    id: "student-care",
    label: "Student Care",
    subtitle: "International Education & Intake Campaigns",
    year: "2026",
    count: 20,
  },
  {
    id: "insights-carousel",
    label: "Placement Insights",
    subtitle: "Editorial Data & Recruitment Carousels",
    year: "2025",
    count: 10,
  },
  {
    id: "quanthexa",
    label: "QuantHexa",
    subtitle: "Agri-Tech & Drone Product Promotions",
    year: "2026",
    count: 2,
  },
];

const padSeq = (n: number) => String(n).padStart(2, "0");

export const GRAPHIC_DESIGN_ITEMS: GraphicDesignItem[] = [
  // 1. ANI Visa Services (9)
  ...Array.from({ length: 9 }, (_, i) => {
    const seq = i + 1;
    return {
      id: `ani-visa-${seq}`,
      src: `/graphic_designs/ani_visa_services/webp/ani_${seq}.webp`,
      title: `ANI Visa ${padSeq(seq)}`,
      categoryId: "ani-visa" as const,
      categoryLabel: "ANI Visa Services",
      year: "2025",
      sequence: seq,
    };
  }),

  // 2. Travellers Bridge (11)
  ...Array.from({ length: 11 }, (_, i) => {
    const seq = i + 1;
    return {
      id: `travellers-bridge-${seq}`,
      src: `/graphic_designs/travellersBridge/webp/travellers_bridge_${seq}.webp`,
      title: `Travellers ${padSeq(seq)}`,
      categoryId: "travellers-bridge" as const,
      categoryLabel: "Travellers Bridge",
      year: "2025",
      sequence: seq,
    };
  }),

  // 3. Tristone Creations (5)
  ...Array.from({ length: 5 }, (_, i) => {
    const seq = i + 1;
    return {
      id: `tristone-banners-${seq}`,
      src: `/graphic_designs/tristoneCarouselBanners/webp/tristone_creations_${seq}.webp`,
      title: `Tristone ${padSeq(seq)}`,
      categoryId: "tristone-banners" as const,
      categoryLabel: "Tristone Creations",
      year: "2025",
      sequence: seq,
    };
  }),

  // 4. Nortiqa (11)
  ...Array.from({ length: 11 }, (_, i) => {
    const seq = i + 1;
    return {
      id: `nortiqa-${seq}`,
      src: `/graphic_designs/nortiqa/webp/nortiqa_${seq}.webp`,
      title: `Nortiqa ${padSeq(seq)}`,
      categoryId: "nortiqa" as const,
      categoryLabel: "Nortiqa",
      year: "2023",
      sequence: seq,
    };
  }),

  // 5. Student Care (20)
  ...Array.from({ length: 20 }, (_, i) => {
    const seq = i + 1;
    return {
      id: `student-care-${seq}`,
      src: `/graphic_designs/studentCare/webp/studnet_care_${seq}.webp`,
      title: `Student Care ${padSeq(seq)}`,
      categoryId: "student-care" as const,
      categoryLabel: "Student Care",
      year: "2026",
      sequence: seq,
    };
  }),

  // 6. Placement Insights Carousel (10)
  ...Array.from({ length: 10 }, (_, i) => {
    const seq = i + 1;
    return {
      id: `insights-carousel-${seq}`,
      src: `/graphic_designs/inights_carousel/webp/insights_carousel_${seq}.webp`,
      title: `Insights ${padSeq(seq)}`,
      categoryId: "insights-carousel" as const,
      categoryLabel: "Placement Insights",
      year: "2025",
      sequence: seq,
    };
  }),

  // 7. QuantHexa (2)
  ...Array.from({ length: 2 }, (_, i) => {
    const seq = i + 1;
    return {
      id: `quanthexa-${seq}`,
      src: `/graphic_designs/QuantHexa/webp/quantHexa_${seq}.webp`,
      title: `QuantHexa ${padSeq(seq)}`,
      categoryId: "quanthexa" as const,
      categoryLabel: "QuantHexa",
      year: "2026",
      sequence: seq,
    };
  }),
];

/** Fisher-Yates shuffle returning a fresh randomized copy of graphic design items. */
export function shuffleGraphicDesigns(
  items: GraphicDesignItem[] = GRAPHIC_DESIGN_ITEMS,
): GraphicDesignItem[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
