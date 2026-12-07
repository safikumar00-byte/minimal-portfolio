export type ProjectCaseStudyDetails = {
  year?: string;
  status?: string;
  role?: string;
  timeline?: string;
  tools?: string[];
  lead: string;
  overview: string[];
  metadata?: {
    label: string;
    value: string;
  }[];
  highlights?: {
    value: string;
    label: string;
  }[];
  deliverables?: string[];
  typeLabel?: string;
  galleryEyebrow?: string;
  galleryTitle?: string;
  figmaUrl?: string;
  ctaLabel?: string;
};

export const PROJECT_CASE_STUDIES: Record<string, ProjectCaseStudyDetails> = {
  turbopaisa: {
    year: "2024",
    status: "Shipped",
    role: "Lead UI/UX Designer & Frontend Developer",
    timeline: "Eight weeks · 2024",
    tools: ["Figma", "React Native", "Tailwind CSS", "Design Systems"],
    lead: "A playful, frictionless rewards engine built for daily retention.",
    overview: [
      "TurboPaisa was created to turn fragmented reward actions into a cohesive, engaging mobile habit. Many earning apps suffer from cluttered layouts, unclear redemption rules, and opaque transaction states.",
      "By rethinking the journey from initial task discovery to wallet payouts, TurboPaisa combines tactile gamification with immediate financial clarity.",
    ],
    highlights: [
      {
        value: "4 Modes",
        label: "Scratch cards, daily tasks, quizzes & offers",
      },
      {
        value: "Instant Wallet",
        label: "Transparent point ledger & direct payouts",
      },
      {
        value: "Tactile Loops",
        label: "Physics-based reveals & referral multiplier",
      },
    ],
    figmaUrl:
      "https://www.figma.com/design/HvtFw171Xxz7oVaqDQHIGC/TurboPaisa-Mobile-App--Copy-?node-id=0-1&p=f",
  },
  credbuddha: {
    year: "2024",
    status: "Shipped",
    role: "Lead UI/UX Designer & Mobile Interface Flow",
    timeline: "Ten weeks · 2024",
    tools: ["Figma", "Design Systems", "Prototyping", "User Research"],
    lead: "Demystifying credit qualification through transparent, guided micro-steps.",
    overview: [
      "Securing personal credit is traditionally an anxious, paper-intensive ordeal fraught with sudden rejection. CredBuddha redesigns loan discovery into a guided, supportive mobile flow.",
      "The application breaks complex financial disclosures and qualification questionnaires into progressive stages, offering immediate feedback and curated pre-approved options from vetted lenders.",
    ],
    highlights: [
      {
        value: "5 States",
        label: "Discovery, form, pending, approved & denied",
      },
      {
        value: "Multi-Step",
        label: "Progressive disclosure loan application flow",
      },
      {
        value: "Mobile-First",
        label: "Optimized for frictionless financial decisions",
      },
    ],
    figmaUrl:
      "https://www.figma.com/design/L03mwtiwKeLRPx8Ti7SF02/Credbuddha-v-2--Copy-?node-id=102-45&p=f",
  },
  "cvm-hrm": {
    year: "2024–2025",
    status: "Production",
    role: "Lead Product Designer & Frontend Developer",
    timeline: "Enterprise rollout · 2024–2025",
    tools: ["React.js", "Tailwind CSS", "Figma", "Enterprise Design Systems"],
    lead: "High-density operational clarity for everyday enterprise workflows.",
    overview: [
      "Core Volt Matrix unifies fragmented HR spreadsheets and portal tools into an intuitive desktop dashboard. Clocking attendance, submitting expense and leave requests, and reviewing team calendars are accessible in 1-click workflows from the main overview.",
      "HR administrators gain immediate operational visibility with pending request counters, attendance summaries, and department alerts across the organization.",
    ],
    highlights: [
      {
        value: "6 Modules",
        label: "Onboarding, attendance, leaves, assets & team directory",
      },
      {
        value: "Dual Portals",
        label: "Tailored dashboards for staff and HR administrators",
      },
      {
        value: "Desktop Suite",
        label: "Persistent navigation rail and high-density data tables",
      },
    ],
    figmaUrl:
      "https://www.figma.com/design/QHz9fHEgbZqwUJKJR6N8ab/CVM-HRM?node-id=374-16318",
  },
};
