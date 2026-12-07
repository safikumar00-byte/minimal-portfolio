export type LandingPageCategory = "Fintech" | "Follow-ups" | "Games" | "Rewards";

export type LandingPage = {
  id: string;
  title: string;
  category: LandingPageCategory;
  src: string;
};

export const LANDING_PAGE_CATEGORIES: LandingPageCategory[] = [
  "Fintech",
  "Follow-ups",
  "Games",
  "Rewards",
];

export const LANDING_PAGES: LandingPage[] = [
  {
    id: "cb-loan-application",
    title: "CredBuddha | Loan Application",
    category: "Fintech",
    src: "/html-categories/fintech/cbform1/CredbuddhaLandingPage.html",
  },
  {
    id: "cb-app-landing",
    title: "CredBuddha App Landing Page",
    category: "Fintech",
    src: "/html-categories/fintech/cblanidngpage2/index.html",
  },
  {
    id: "cb-document-landing",
    title: "CredBuddha Application Landing",
    category: "Fintech",
    src: "/html-categories/fintech/landing3/Document.html",
  },
  {
    id: "piramal-finance-offer",
    title: "Piramal Finance Loan Offer",
    category: "Fintech",
    src: "/html-categories/fintech/pirmalfinance5/PirmalFinance.html",
  },
  {
    id: "cb-success",
    title: "CredBuddha Success Page",
    category: "Follow-ups",
    src: "/html-categories/follow-ups/cbsuccess/index.html",
  },
  {
    id: "piramal-offer-success",
    title: "Piramal Finance Offer Success",
    category: "Follow-ups",
    src: "/html-categories/follow-ups/pirmalNew/offerPage.html",
  },
  {
    id: "spin-and-win",
    title: "Spin & Win · Mega Prize Bonus",
    category: "Games",
    src: "/html-categories/games/five/five.html",
  },
  {
    id: "lucky-spin-wheel",
    title: "Lucky Spin Wheel",
    category: "Games",
    src: "/html-categories/games/lucky-spin/LuckySpinWheel.html",
  },
  {
    id: "mystery-box",
    title: "Mystery Box",
    category: "Games",
    src: "/html-categories/games/mystery_box/index.html",
  },
  {
    id: "scratch-card",
    title: "Scratch Card",
    category: "Games",
    src: "/html-categories/games/royalityprogram/ScratchCard.html",
  },
  {
    id: "rummy-culture",
    title: "Rummy Culture",
    category: "Games",
    src: "/html-categories/games/rummyculture/RummyCulture.html",
  },
  {
    id: "rummy-time",
    title: "Rummy Time",
    category: "Games",
    src: "/html-categories/games/rummytime/RummyTime.html",
  },
  {
    id: "spin-wheel-experience",
    title: "Spin Wheel Experience",
    category: "Games",
    src: "/html-categories/games/spin-wheel/Spin_Wheel_files/SpinWheel.html",
  },
  {
    id: "spins-eight",
    title: "Spins · Eight",
    category: "Games",
    src: "/html-categories/games/spins-all/eight/spins.html",
  },
  {
    id: "spins-second",
    title: "Spins · Second",
    category: "Games",
    src: "/html-categories/games/spins-all/sec/Spins.html",
  },
  {
    id: "spins-six",
    title: "Spins · Six",
    category: "Games",
    src: "/html-categories/games/spins-all/six/six.html",
  },
  {
    id: "spin-wheel-three",
    title: "Spin Wheel 3",
    category: "Games",
    src: "/html-categories/games/SpinWheel3/SpinWheel3.html",
  },
  {
    id: "low-credit-offer",
    title: "Low Credit Offer",
    category: "Rewards",
    src: "/html-categories/rewards/lowcreditoffer/Landingpage.html",
  },
  {
    id: "low-credit-rewards-two",
    title: "LowCredit Rewards · Two",
    category: "Rewards",
    src: "/html-categories/rewards/lowcreditrewards2/index.html",
  },
  {
    id: "low-credit-rewards-three",
    title: "LowCredit Rewards · Three",
    category: "Rewards",
    src: "/html-categories/rewards/lowcreditrewards3/index.html",
  },
  {
    id: "offer-prize",
    title: "Prize Offer",
    category: "Rewards",
    src: "/html-categories/rewards/offer/index.html",
  },
  {
    id: "loyalty-program",
    title: "Loyalty Program",
    category: "Rewards",
    src: "/html-categories/rewards/royalityprogram/index.html",
  },
  {
    id: "share-and-gain",
    title: "Share and Gain",
    category: "Rewards",
    src: "/html-categories/rewards/snglanding/index.html",
  },
];
