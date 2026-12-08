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
  solution?: {
    lead?: string;
    blocks: {
      subheading?: string;
      lead?: string;
      body: string[];
      images?: {
        src: string;
        alt: string;
        title: string;
      }[];
    }[];
  };
  behindTheBuild?: {
    lead?: string;
    paragraphs: string[];
    note?: string;
  };
  reflection?: {
    lead?: string;
    paragraphs: string[];
  };
  typeLabel?: string;
  galleryEyebrow?: string;
  galleryTitle?: string;
  prototypeUrl?: string;
  figmaUrl?: string;
  ctaLabel?: string;
};

export const PROJECT_CASE_STUDIES: Record<string, ProjectCaseStudyDetails> = {
  turbopaisa: {
    year: "2024",
    status: "Shipped",
    role: "Product Designer & Frontend Developer",
    timeline: "Eight weeks · 2024",
    tools: ["Figma", "React Native", "Tailwind CSS", "Motion Design"],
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
    solution: {
      lead: "Everything you need to turn spare moments into tangible rewards.",
      blocks: [
        {
          subheading: "Tactile earning activities & daily retention",
          lead: "Engaging micro-interactions that make earning fun and rewarding.",
          body: [
            "TurboPaisa centers on quick, delightful daily user actions. The home dashboard provides a dynamic overview of available tasks, interactive scratch cards, and partner offers, encouraging habitual daily retention.",
            "Scratch-card reveals incorporate spring physics and tactile cues, delivering an immediate sense of celebration and reward.",
          ],
          images: [
            {
              src: "/figma/turbopaisa/screens/home-dashboard/turbopaisa-home-rewards-dashboard-default-01.jpg",
              alt: "TurboPaisa home screen with earning activities",
              title: "Home & feed",
            },
            {
              src: "/figma/turbopaisa/screens/scratch-cards/turbopaisa-tasks-scratch-card-ready-01.jpg",
              alt: "TurboPaisa scratch-card rewards screen",
              title: "Scratch cards",
            },
            {
              src: "/figma/turbopaisa/screens/wallet/turbopaisa-wallet-balance-default-01.jpg",
              alt: "TurboPaisa points wallet",
              title: "Points wallet",
            },
          ],
        },
        {
          subheading: "Viral growth loops and transparent cashout",
          lead: "Incentivizing organic growth through clear multi-tier referral bonuses.",
          body: [
            "The referral hub provides users with custom invite links, clear earnings progress, and milestone bonuses that unlock as friends sign up.",
            "The wallet interface provides unambiguous point-to-cash exchange rates and immediate transaction histories, ensuring users trust their accumulated rewards.",
          ],
          images: [
            {
              src: "/figma/turbopaisa/screens/referrals/turbopaisa-referrals-invite-hub-default-01.jpg",
              alt: "TurboPaisa refer-and-earn screen",
              title: "Referral hub",
            },
            {
              src: "/figma/turbopaisa/screens/transactions/turbopaisa-wallet-transaction-history-ledger-01.jpg",
              alt: "TurboPaisa payout history",
              title: "Transaction history",
            },
          ],
        },
      ],
    },
    behindTheBuild: {
      lead: "Balancing vibrant gamification with crisp, readable layout.",
      paragraphs: [
        "Rewards applications frequently slide into visual noise. We established a restrained layout grid where vibrant brand accents highlight interactive cards without overwhelming the typography.",
        "Performance on budget smartphones was a critical benchmark, requiring lightweight animations and optimized asset rendering across Android devices.",
      ],
      note: "All screens shown are from the design files. Interactions and animations follow the prototype specifications.",
    },
    reflection: {
      lead: "Trust is the ultimate retention metric in reward platforms.",
      paragraphs: [
        "Gamification gets users through the door, but transparent redemption and prompt payouts are what retain them.",
        "Designing the wallet with bank-grade precision established long-term trust and sustained user engagement across the lifecycle.",
      ],
    },
    figmaUrl:
      "https://www.figma.com/design/HvtFw171Xxz7oVaqDQHIGC/TurboPaisa-Mobile-App--Copy-?node-id=0-1&p=f",
  },
  credbuddha: {
    year: "2024",
    status: "Shipped",
    role: "Lead UI/UX Designer & Mobile Flow Architect",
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
    solution: {
      lead: "Guiding borrowers from initial curiosity to verified funds with complete transparency.",
      blocks: [
        {
          subheading: "Progressive loan application & eligibility",
          lead: "Breaking data-heavy financial forms into digestible stages.",
          body: [
            "Traditional loan applications overwhelm applicants with upfront document demands and complex interest tables. CredBuddha replaces lengthy questionnaires with progressive disclosure—breaking the qualification flow into bite-sized, validated stages.",
            "Each screen features contextual guidance, real-time input validation, and transparent loan terms to reduce applicant drop-off.",
          ],
          images: [
            {
              src: "/figma/credbuddha/screens/loan-discovery/credbuddha-loan-discovery-dashboard-feed-default-01.jpg",
              alt: "CredBuddha home screen with loan categories",
              title: "Home & categories",
            },
            {
              src: "/figma/credbuddha/screens/loan-application/credbuddha-loan-application-terms-selection-default-01.jpg",
              alt: "CredBuddha apply-for-a-loan introduction",
              title: "Apply for a loan",
            },
            {
              src: "/figma/credbuddha/screens/loan-application/credbuddha-loan-application-personal-details-step-02.jpg",
              alt: "CredBuddha application details form",
              title: "Application details",
            },
          ],
        },
        {
          subheading: "Status transparency & pre-approved partner offers",
          lead: "Eliminating post-submission anxiety with clear state feedback.",
          body: [
            "After form submission, users receive instantaneous status updates with clear timelines for document verification and lender review.",
            "If a specific loan is held for verification, the app surfaces tailored pre-approved partner alternatives so applicants always have immediate options.",
          ],
          images: [
            {
              src: "/figma/credbuddha/screens/application-status/credbuddha-application-review-pending-01.jpg",
              alt: "CredBuddha loan application pending review",
              title: "Pending review state",
            },
            {
              src: "/figma/credbuddha/screens/loan-discovery/credbuddha-loan-discovery-offers-default-02.jpg",
              alt: "CredBuddha pre-approved loan offers",
              title: "Pre-approved offers",
            },
          ],
        },
      ],
    },
    behindTheBuild: {
      lead: "Designing for trust in regulated financial environments.",
      paragraphs: [
        "Fintech workflows require strict data collection while maintaining user trust. Standardized typography, consistent input tokens, and explicit privacy reassurance reduce drop-off at every stage.",
        "Component states were systematically designed for credit-verification pauses, rejected status messaging with constructive alternatives, and pre-approved partner cards.",
      ],
      note: "Product behavior and flow descriptions are based on the supplied design files.",
    },
    reflection: {
      lead: "In financial workflows, clarity is speed.",
      paragraphs: [
        "When users clearly understand why information is needed and what happens next, completion rates climb significantly.",
        "Simple visual presentation reduces cognitive fatigue, transforming what could be an intimidating financial chore into an empowering experience.",
      ],
    },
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
    solution: {
      lead: "Modern ergonomics and operational clarity for enterprise management.",
      blocks: [
        {
          subheading: "Operational dashboard & self-service leaves",
          lead: "Unifying fragmented HR spreadsheets into intuitive centralized dashboards.",
          body: [
            "Core Volt Matrix replaces disconnected spreadsheets and email threads with a single desktop hub. Employees can check leave quotas, request time off, and track approval status in real time.",
            "HR administrators gain immediate operational visibility with pending request counters, attendance summaries, and department alerts.",
          ],
          images: [
            {
              src: "/figma/cvm-hrms/screens/dashboard/cvm-hrms-dashboard-overview-default-01.jpg",
              alt: "CVM HRM overview dashboard",
              title: "Overview dashboard",
            },
            {
              src: "/figma/cvm-hrms/screens/leave-management/cvm-hrms-leave-balances-dashboard-default-01.jpg",
              alt: "CVM HRM leave management dashboard",
              title: "Leave management",
            },
          ],
        },
        {
          subheading: "Employee onboarding & IT asset tracking",
          lead: "Tracking employee progression and equipment handovers from day one.",
          body: [
            "New team members navigate step-by-step onboarding checklists, document uploads, and company policy acknowledgments.",
            "The integrated asset module tracks serial numbers, warranties, and equipment allocation to prevent inventory loss across distributed teams.",
          ],
          images: [
            {
              src: "/figma/cvm-hrms/screens/employee-onboarding/cvm-hrms-onboarding-cohort-dashboard-default-01.jpg",
              alt: "CVM HRM employee onboarding",
              title: "Onboarding milestones",
            },
            {
              src: "/figma/cvm-hrms/screens/asset-management/cvm-hrms-assets-management-dashboard-01.jpg",
              alt: "CVM HRM asset management",
              title: "Hardware inventory",
            },
          ],
        },
        {
          subheading: "Attendance tracking & organizational directory",
          lead: "Precision timesheets and transparent company-wide directory.",
          body: [
            "Timesheet reviews, overtime calculations, and shift logs are presented in high-density data tables with sorting, filtering, and export capabilities.",
            "The team directory facilitates cross-department communication with search, reporting lines, and contact details.",
          ],
          images: [
            {
              src: "/figma/cvm-hrms/screens/attendance/cvm-hrms-attendance-overview-calendar-default-01.jpg",
              alt: "CVM HRM attendance tracking",
              title: "Timesheets & attendance",
            },
            {
              src: "/figma/cvm-hrms/screens/employee-management/cvm-hrms-team-department-roster-directory-01.jpg",
              alt: "CVM HRM team directory",
              title: "Department directory",
            },
          ],
        },
      ],
    },
    behindTheBuild: {
      lead: "Architecting a scalable design system for dense enterprise data.",
      paragraphs: [
        "Enterprise software requires consistent data density and keyboard accessibility. We built a modular component library in React and Tailwind CSS featuring standardized tables, badge variants, modal dialogs, and persistent sidebar navigation.",
        "Color was used deliberately: neutral tones for structure, with green, amber, and red reserved for approved, pending, and rejected states.",
      ],
      note: "Desktop web portal designed for productivity across multi-department teams.",
    },
    reflection: {
      lead: "Consumer-grade UX belongs in enterprise tools.",
      paragraphs: [
        "Enterprise tools are often tolerated rather than enjoyed. Modern spacing, responsive layouts, and deliberate transitions proved that administrative software can feel as fast and pleasant as consumer products.",
      ],
    },
    figmaUrl:
      "https://www.figma.com/design/QHz9fHEgbZqwUJKJR6N8ab/CVM-HRM?node-id=374-16318",
    prototypeUrl:
      "https://embed.figma.com/proto/QHz9fHEgbZqwUJKJR6N8ab/CVM-HRM?node-id=39-10478&p=f&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=39%3A10478&embed-host=share",
  },
};
