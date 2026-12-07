import type { ProjectCaseStudyDetails } from "./project-details";

type BrandProjectImage = {
  src: string;
  alt: string;
  title: string;
  fit?: "cover" | "contain";
};

export type BrandingProject = {
  slug: string;
  name: string;
  discipline: string;
  description: string;
  format: "brand";
  heroBackground: string;
  cover: BrandProjectImage;
  screens: BrandProjectImage[];
  details: ProjectCaseStudyDetails;
};

type BrandProjectData = Omit<
  BrandingProject,
  "format" | "details"
> & {
  archiveCount: number;
  deliverables: string[];
};

function createBrandProject({
  archiveCount,
  deliverables,
  ...project
}: BrandProjectData): BrandingProject {
  return {
    ...project,
    format: "brand",
    details: {
      typeLabel: "Brand identity",
      lead: project.description,
      overview: [],
      metadata: [
        { label: "Industry", value: project.discipline },
        { label: "Brand assets", value: `${archiveCount} catalogued pieces` },
      ],
      deliverables,
      galleryEyebrow: "Identity, applications & collateral",
      galleryTitle: "The brand in use",
    },
  };
}

export const BRANDING_PROJECTS: BrandingProject[] = [
  createBrandProject({
    slug: "urban-sprouts",
    name: "Urban Sprouts",
    discipline: "Agriculture & Organic",
    description:
      "Sustainable vertical farming and microgreen nursery identity, with a biological sprout symbol, eco-packaging tokens, and agricultural display collateral.",
    archiveCount: 28,
    deliverables: [
      "Organic Brandmark",
      "Color Palette",
      "Cardboard Packaging",
      "Label Systems",
      "Store Signage",
    ],
    heroBackground: "linear-gradient(145deg, #5f973d, #dcebc8)",
    cover: {
      src: "/brand-gallery/urban-sprouts/urban-sprouts-identity-master-suite-spread-preview-01.png",
      alt: "Urban Sprouts brand identity suite preview",
      title: "Master brand identity suite",
      fit: "contain",
    },
    screens: [
      {
        src: "/brand-gallery/urban-sprouts/urban-sprouts-identity-master-suite-spread-preview-01.png",
        alt: "Urban Sprouts master identity system spread",
        title: "Master identity system",
        fit: "contain",
      },
      {
        src: "/brand-gallery/urban-sprouts/urban-sprouts-application-digital-storefront-preview-01.png",
        alt: "Urban Sprouts digital storefront and mobile shopping UI",
        title: "Digital storefront",
        fit: "contain",
      },
      {
        src: "/brand-gallery/urban-sprouts/urban-sprouts-mockup-stationery-collateral-preview-01.png",
        alt: "Urban Sprouts stationery and letterhead suite",
        title: "Stationery suite",
        fit: "contain",
      },
    ],
  }),
  createBrandProject({
    slug: "lunex",
    name: "Lunex Luxury",
    discipline: "Luxury & Retail",
    description:
      "A bespoke retail and lifestyle identity built around an interlocking geometric monogram, gold-leaf packaging, and considered customer stationery.",
    archiveCount: 8,
    deliverables: [
      "Geometric Monogram",
      "Hangtag Mockups",
      "Stationery Kit",
      "Gold Foil Specs",
      "Garment Labels",
    ],
    heroBackground: "linear-gradient(145deg, #151412, #a68b4e)",
    cover: {
      src: "/brand-gallery/lunex/lunex-mockup-apparel-price-hangtag-01.jpg",
      alt: "Lunex luxury apparel hangtag and foil-stamped price label",
      title: "Luxury apparel hangtag",
      fit: "cover",
    },
    screens: [
      {
        src: "/brand-gallery/lunex/lunex-mockup-apparel-price-hangtag-01.jpg",
        alt: "Lunex luxury apparel hangtag and foil-stamped price label",
        title: "Apparel hangtag",
        fit: "cover",
      },
      {
        src: "/brand-gallery/lunex/lunex-logo-primary-monogram-gold-01.png",
        alt: "Lunex gold interlocking monogram crest",
        title: "Primary monogram",
        fit: "contain",
      },
      {
        src: "/brand-gallery/lunex/lunex-mockup-stationery-thank-you-card-01.jpg",
        alt: "Lunex bespoke customer stationery and thank-you card",
        title: "Customer stationery",
        fit: "cover",
      },
    ],
  }),
  createBrandProject({
    slug: "moon-safe",
    name: "Moon Safe Diagnostics",
    discipline: "Healthcare & Biotech",
    description:
      "A clinical diagnostics identity spanning sterile packaging, corporate stationery, and clear environmental signage for a healthcare setting.",
    archiveCount: 42,
    deliverables: [
      "Clinical Identity",
      "Vial & Tube Labels",
      "Signage Suite",
      "PPE Branding",
      "Stationery Pack",
    ],
    heroBackground: "linear-gradient(145deg, #102d62, #77c8c0)",
    cover: {
      src: "/brand-gallery/moon-safe/moon-safe-mockup-trade-exhibition-booth-display-01.jpg",
      alt: "Moon Safe diagnostic brand at a medical exhibition",
      title: "Exhibition display",
      fit: "cover",
    },
    screens: [
      {
        src: "/brand-gallery/moon-safe/moon-safe-mockup-trade-exhibition-booth-display-01.jpg",
        alt: "Moon Safe diagnostic brand at a medical exhibition",
        title: "Exhibition display",
        fit: "cover",
      },
      {
        src: "/brand-gallery/moon-safe/moon-safe-mockup-corporate-visiting-business-cards-01.jpg",
        alt: "Moon Safe clinical diagnostic business card suite",
        title: "Business cards",
        fit: "cover",
      },
    ],
  }),
  createBrandProject({
    slug: "volt-matrix",
    name: "Volt Matrix",
    discipline: "Enterprise & Energy",
    description:
      "An enterprise energy and workflow identity pairing a modular visual language with technical collateral and a digital operations platform.",
    archiveCount: 8,
    deliverables: [
      "Identity Emblem",
      "Design Tokens",
      "Stationery Pack",
      "Corporate Badges",
      "Design Guide",
    ],
    heroBackground: "linear-gradient(145deg, #063f38, #9ecb4c)",
    cover: {
      src: "/brand-gallery/volt-matrix/volt-matrix-application-portal-architecture-hero-01.jpg",
      alt: "Volt Matrix enterprise operations portal architecture",
      title: "Operations portal",
      fit: "cover",
    },
    screens: [
      {
        src: "/brand-gallery/volt-matrix/volt-matrix-application-portal-architecture-hero-01.jpg",
        alt: "Volt Matrix enterprise operations portal architecture",
        title: "Operations portal",
        fit: "cover",
      },
      {
        src: "/brand-gallery/volt-matrix/volt-matrix-logo-primary-mark-electric-green-01.jpg",
        alt: "Volt Matrix electric green identity mark",
        title: "Primary identity",
        fit: "cover",
      },
      {
        src: "/brand-gallery/volt-matrix/volt-matrix-identity-grid-typography-tokens-01.jpg",
        alt: "Volt Matrix typography grid and brand tokens",
        title: "Typography & tokens",
        fit: "cover",
      },
    ],
  }),
  createBrandProject({
    slug: "bug-bloons",
    name: "Bug Blooms",
    discipline: "Agriculture & Organic",
    description:
      "A regenerative agriculture identity for organic fertilizer, bringing a butterfly-earthworm monogram together with eco-packaging and farm campaign collateral.",
    archiveCount: 14,
    deliverables: [
      "Organic Monogram",
      "Logo Construction",
      "Color Specs",
      "Eco Packaging",
      "Billboard Campaign",
    ],
    heroBackground: "linear-gradient(145deg, #064d49, #d0a45b)",
    cover: {
      src: "/brand-gallery/bug-bloons/bug-bloons-application-highway-billboard-mockup-01.jpg",
      alt: "Bug Blooms agricultural billboard campaign",
      title: "Billboard campaign",
      fit: "cover",
    },
    screens: [
      {
        src: "/brand-gallery/bug-bloons/bug-bloons-application-highway-billboard-mockup-01.jpg",
        alt: "Bug Blooms agricultural billboard campaign",
        title: "Billboard campaign",
        fit: "cover",
      },
      {
        src: "/brand-gallery/bug-bloons/bug-bloons-identity-color-palette-typography-01.jpg",
        alt: "Bug Blooms organic color and typography standards",
        title: "Color & typography",
        fit: "cover",
      },
      {
        src: "/brand-gallery/bug-bloons/bug-bloons-logo-symbol-organic-monogram-light-01.jpg",
        alt: "Bug Blooms butterfly and earthworm monogram",
        title: "Organic monogram",
        fit: "cover",
      },
    ],
  }),
  createBrandProject({
    slug: "sfx-forex",
    name: "SFX Forex",
    discipline: "Fintech & Markets",
    description:
      "A visual identity for an algorithmic foreign-exchange trading portal, with dynamic market-wave iconography and a consistent social presence.",
    archiveCount: 4,
    deliverables: [
      "Trading Icon",
      "App Launcher",
      "Avatar Graphics",
      "Market Banners",
      "Vector Logos",
    ],
    heroBackground: "linear-gradient(145deg, #0d1930, #3b527c)",
    cover: {
      src: "/brand-gallery/sfx-forex/sfx-forex-application-social-media-avatar-01.jpg",
      alt: "SFX Forex social avatar and market watermark",
      title: "Social avatar",
      fit: "cover",
    },
    screens: [
      {
        src: "/brand-gallery/sfx-forex/sfx-forex-application-social-media-avatar-01.jpg",
        alt: "SFX Forex social avatar and market watermark",
        title: "Social avatar",
        fit: "cover",
      },
      {
        src: "/brand-gallery/sfx-forex/sfx-forex-logo-primary-horizontal-01.jpg",
        alt: "SFX Forex horizontal corporate wordmark",
        title: "Primary wordmark",
        fit: "cover",
      },
      {
        src: "/brand-gallery/sfx-forex/sfx-forex-logo-symbol-square-app-01.jpg",
        alt: "SFX Forex square app icon",
        title: "App icon",
        fit: "cover",
      },
    ],
  }),
  createBrandProject({
    slug: "grow-fast",
    name: "Grow Fast Nutrition",
    discipline: "Agriculture & Organic",
    description:
      "Agricultural plant bio-nutrient packaging with clear product labeling, application guidance, and print-ready dieline artwork.",
    archiveCount: 3,
    deliverables: [
      "Die-Cut Packaging",
      "Front Bag Art",
      "Back Specs Label",
      "Print Ready Flat",
      "Store Display",
    ],
    heroBackground: "linear-gradient(145deg, #355f36, #c7d777)",
    cover: {
      src: "/brand-gallery/grow-fast-package/grow-fast-product-packaging-bag-front-01.png",
      alt: "Grow Fast plant nutrition packaging front",
      title: "Product packaging",
      fit: "contain",
    },
    screens: [
      {
        src: "/brand-gallery/grow-fast-package/grow-fast-product-packaging-bag-front-01.png",
        alt: "Grow Fast plant nutrition packaging front",
        title: "Packaging front",
        fit: "contain",
      },
      {
        src: "/brand-gallery/grow-fast-package/grow-fast-product-packaging-bag-back-01.jpg",
        alt: "Grow Fast product application directions and nutrient details",
        title: "Packaging back",
        fit: "cover",
      },
      {
        src: "/brand-gallery/grow-fast-package/grow-fast-product-packaging-dieline-flat-01.png",
        alt: "Grow Fast full die-cut packaging artwork",
        title: "Print-ready dieline",
        fit: "contain",
      },
    ],
  }),
  createBrandProject({
    slug: "tristone",
    name: "Tristone Creations",
    discipline: "Media & Design Agency",
    description:
      "A creative studio identity explored through isometric 3D emblems, vector monograms, and a flexible visual language for digital campaigns.",
    archiveCount: 9,
    deliverables: [
      "Primary Brandmark",
      "Isometric Emblems",
      "Identity Concepts",
      "Vector Monograms",
      "Design Guide",
    ],
    heroBackground: "linear-gradient(145deg, #19191d, #a6c84a)",
    cover: {
      src: "/brand-gallery/tristone/tristone-logo-primary-horizontal-isometric-01.png",
      alt: "Tristone Creations isometric primary wordmark",
      title: "Primary wordmark",
      fit: "contain",
    },
    screens: [
      {
        src: "/brand-gallery/tristone/tristone-logo-primary-horizontal-isometric-01.png",
        alt: "Tristone Creations isometric primary wordmark",
        title: "Primary wordmark",
        fit: "contain",
      },
      {
        src: "/brand-gallery/tristone/tristone-logo-symbol-isometric-wireframe-s-01.png",
        alt: "Tristone geometric isometric wireframe emblem",
        title: "Wireframe emblem",
        fit: "contain",
      },
      {
        src: "/brand-gallery/tristone/tristone-logo-symbol-extruded-3d-dual-tone-01.png",
        alt: "Tristone dual-tone extruded emblem",
        title: "3D emblem",
        fit: "contain",
      },
    ],
  }),
  createBrandProject({
    slug: "cpt",
    name: "CPT Solutions",
    discipline: "Enterprise & Consulting",
    description:
      "A strategic technology consultancy identity combining an executive wordmark, a distinctive monogram, and supporting corporate collateral.",
    archiveCount: 2,
    deliverables: [
      "Corporate Wordmark",
      "App Icon",
      "Letterhead",
      "Brand Standards",
      "Digital Assets",
    ],
    heroBackground: "linear-gradient(145deg, #172c41, #73adc4)",
    cover: {
      src: "/brand-gallery/cpt/cpt-logo-primary-wordmark-horizontal-01.png",
      alt: "CPT Solutions corporate wordmark",
      title: "Corporate wordmark",
      fit: "contain",
    },
    screens: [
      {
        src: "/brand-gallery/cpt/cpt-logo-primary-wordmark-horizontal-01.png",
        alt: "CPT Solutions corporate wordmark",
        title: "Primary wordmark",
        fit: "contain",
      },
      {
        src: "/brand-gallery/cpt/cpt-logo-symbol-app-launcher-01.png",
        alt: "CPT Solutions enterprise app icon",
        title: "App icon",
        fit: "contain",
      },
    ],
  }),
  createBrandProject({
    slug: "archieve",
    name: "Approvals & Lending",
    discipline: "Fintech & Corporate",
    description:
      "A set of fintech trust marks and instant-disbursal icons, supported by executive stationery and branded corporate merchandise.",
    archiveCount: 10,
    deliverables: [
      "Trust Badges",
      "Credit Logos",
      "GV Solutions Cards",
      "Paper Mockup",
      "Ceramic Mug Merch",
    ],
    heroBackground: "linear-gradient(145deg, #252b4a, #d4ae9e)",
    cover: {
      src: "/brand-gallery/archieve/archieve-mockup-gv-solutions-ceramic-coffee-mug-01.png",
      alt: "GV Solutions branded ceramic coffee mug",
      title: "Corporate merchandise",
      fit: "contain",
    },
    screens: [
      {
        src: "/brand-gallery/archieve/archieve-mockup-gv-solutions-ceramic-coffee-mug-01.png",
        alt: "GV Solutions branded ceramic coffee mug",
        title: "Corporate merchandise",
        fit: "contain",
      },
      {
        src: "/brand-gallery/archieve/archieve-identity-gv-solutions-business-card-front-01.jpg",
        alt: "GV Solutions executive business card front",
        title: "Executive stationery",
        fit: "cover",
      },
      {
        src: "/brand-gallery/archieve/archieve-logo-approvals-in-checkmark-triangle-01.jpg",
        alt: "Approvals.in verified loan checkmark symbol",
        title: "Trust mark",
        fit: "cover",
      },
    ],
  }),
];
