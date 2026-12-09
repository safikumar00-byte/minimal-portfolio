"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import OmbryGraphicRing from "@/components/portfolio/OmbryGraphicRing";
import OfflinePortfolioFooter from "@/components/portfolio/OfflinePortfolioFooter";
import PillNav, { type PillNavItem } from "@/components/portfolio/PillNav";
import GhostMascot from "@/components/portfolio/GhostMascot";
import BrandingProjectsCarousel from "@/components/portfolio/BrandingProjectsCarousel";
import LandingPagesShowcase from "@/components/portfolio/LandingPagesShowcase";
import { LANDING_PAGES } from "@/components/portfolio/landing-page-data";
import ProductDetailsModal from "@/components/portfolio/ProductDetailsModal";
import HeroMusicPlayer from "@/components/portfolio/HeroMusicPlayer";
import ArjunaButton from "@/components/portfolio/ArjunaButton";
import {
  SiAirbnb,
  SiFigma,
  SiFramer,
  SiLottiefiles,
  SiReact,
  SiTailwindcss,
} from "react-icons/si";
import type { BrandingProject } from "@/components/portfolio/branding-projects";
import {
  PROJECT_CASE_STUDIES,
  type ProjectCaseStudyDetails,
} from "@/components/portfolio/project-details";
import { ShowcaseBento } from "@/registry/ui/showcase-bento";

type ProjectScreen = {
  src: string;
  alt: string;
  title: string;
};

type PortfolioProject = {
  slug: string;
  name: string;
  discipline: string;
  description: string;
  tags: string[];
  format: "mobile" | "desktop";
  thumbnail?: ProjectScreen;
  screens: ProjectScreen[];
  details: ProjectCaseStudyDetails;
};

type ProjectOrigin = Pick<DOMRect, "left" | "top" | "width" | "height">;

const NAV_ITEMS: PillNavItem[] = [
  { label: "Work", href: "#work" },
  { label: "Branding", href: "#branding" },
  { label: "Graphic design", href: "#graphic-design" },
  { label: "Landing pages", href: "#landing-pages" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const PORTFOLIO_STICKERS = [
  { name: "Figma", Icon: SiFigma, position: "figma" },
  { name: "Airbnb", Icon: SiAirbnb, position: "airbnb" },
  { name: "React", Icon: SiReact, position: "react" },
  { name: "Framer", Icon: SiFramer, position: "framer" },
  { name: "Tailwind CSS", Icon: SiTailwindcss, position: "tailwind" },
  { name: "LottieFiles", Icon: SiLottiefiles, position: "lottie" },
];

const PROJECTS: PortfolioProject[] = [
  {
    slug: "cvm-hrm",
    name: "Core Volt Matrix",
    discipline: "Web platform · Enterprise",
    description:
      "An HR platform bringing team operations, onboarding, and approvals into one clear workspace.",
    tags: ["Product design", "HRMS", "Web app"],
    format: "desktop",
    thumbnail: {
      src: "/figma/cvm-hrms/cvm-thumbnail.jpg",
      alt: "Core Volt Matrix HRMS dashboard and brand preview",
      title: "Core Volt Matrix HRMS",
    },
    details: PROJECT_CASE_STUDIES["cvm-hrm"],
    screens: [
      {
        src: "/figma/cvm-hrms/screens/dashboard/cvm-hrms-dashboard-overview-default-01.jpg",
        alt: "CVM HRM overview dashboard with attendance, quick actions, and metrics",
        title: "Overview dashboard",
      },
      {
        src: "/figma/cvm-hrms/screens/leave-management/cvm-hrms-leave-balances-dashboard-default-01.jpg",
        alt: "CVM HRM leave management dashboard and request history",
        title: "Leave management",
      },
      {
        src: "/figma/cvm-hrms/screens/attendance/cvm-hrms-attendance-overview-calendar-default-01.jpg",
        alt: "CVM HRM attendance tracking and timesheet review",
        title: "Attendance & timesheets",
      },
      {
        src: "/figma/cvm-hrms/screens/employee-onboarding/cvm-hrms-onboarding-cohort-dashboard-default-01.jpg",
        alt: "CVM HRM employee onboarding dashboard and progress tracker",
        title: "Employee onboarding",
      },
      {
        src: "/figma/cvm-hrms/screens/asset-management/cvm-hrms-assets-management-dashboard-01.jpg",
        alt: "CVM HRM asset management and equipment allocation list",
        title: "Asset management",
      },
      {
        src: "/figma/cvm-hrms/screens/employee-management/cvm-hrms-team-department-roster-directory-01.jpg",
        alt: "CVM HRM team directory and department management",
        title: "Team directory",
      },
      {
        src: "/figma/cvm-hrms/screens/employee-profile/cvm-hrms-employee-profile-overview-default-01.jpg",
        alt: "CVM HRM employee self-service profile and details",
        title: "Employee self-service",
      },
      {
        src: "/figma/cvm-hrms/screens/approvals/cvm-hrms-approvals-central-hr-queue-01.jpg",
        alt: "CVM HRM HR requests and approval workflow",
        title: "HR requests",
      },
    ],
  },
  {
    slug: "turbopaisa",
    name: "TurboPaisa",
    discipline: "Mobile product · Rewards",
    description:
      "A rewards and wallet experience built around everyday tasks, games, and clear progress.",
    tags: ["Product design", "Fintech", "Mobile app"],
    format: "mobile",
    details: PROJECT_CASE_STUDIES.turbopaisa,
    screens: [
      {
        src: "/figma/turbopaisa/screens/home-dashboard/turbopaisa-home-rewards-dashboard-default-01.jpg",
        alt: "TurboPaisa home screen with earning activities and offers",
        title: "Home & offers",
      },
      {
        src: "/figma/turbopaisa/screens/wallet/turbopaisa-wallet-balance-default-01.jpg",
        alt: "TurboPaisa wallet showing points and recent transactions",
        title: "Points wallet",
      },
      {
        src: "/figma/turbopaisa/screens/scratch-cards/turbopaisa-tasks-scratch-card-ready-01.jpg",
        alt: "TurboPaisa scratch-card rewards screen",
        title: "Scratch cards",
      },
      {
        src: "/figma/turbopaisa/screens/referrals/turbopaisa-referrals-invite-hub-default-01.jpg",
        alt: "TurboPaisa refer-and-earn screen",
        title: "Refer & earn",
      },
    ],
  },
  {
    slug: "credbuddha",
    name: "CredBuddha",
    discipline: "Mobile product · Lending",
    description:
      "A guided lending journey that makes credit discovery, applications, and decisions easier to follow.",
    tags: ["Product design", "Credit", "Mobile app"],
    format: "mobile",
    details: PROJECT_CASE_STUDIES.credbuddha,
    screens: [
      {
        src: "/figma/credbuddha/screens/loan-discovery/credbuddha-loan-discovery-dashboard-feed-default-01.jpg",
        alt: "CredBuddha home screen with loan categories and offers",
        title: "Home",
      },
      {
        src: "/figma/credbuddha/screens/loan-discovery/credbuddha-loan-discovery-offers-default-02.jpg",
        alt: "CredBuddha list of pre-approved loan offers",
        title: "Loan offers",
      },
      {
        src: "/figma/credbuddha/screens/loan-application/credbuddha-loan-application-terms-selection-default-01.jpg",
        alt: "CredBuddha apply-for-a-loan introduction screen",
        title: "Apply for a loan",
      },
      {
        src: "/figma/credbuddha/screens/loan-application/credbuddha-loan-application-personal-details-step-02.jpg",
        alt: "CredBuddha first step of the loan application details form",
        title: "Application details",
      },
      {
        src: "/figma/credbuddha/screens/application-status/credbuddha-application-review-pending-01.jpg",
        alt: "CredBuddha loan application pending review screen",
        title: "Application status",
      },
    ],
  },
];

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setIsVisible(true);
        observer.unobserve(entry.target);
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const style = { "--reveal-delay": `${delay}ms` } as CSSProperties;

  return (
    <div
      ref={elementRef}
      className={`motion-reveal${isVisible ? " is-visible" : ""}${className ? ` ${className}` : ""}`}
      style={style}
    >
      {children}
    </div>
  );
}

function ProjectCard({
  project,
  index,
  onOpen,
}: {
  project: PortfolioProject;
  index: number;
  onOpen: (
    project: PortfolioProject,
    origin: ProjectOrigin,
    opener: HTMLButtonElement,
  ) => void;
}) {
  const [activeScreen, setActiveScreen] = useState(0);
  const active = project.screens[activeScreen] ?? project.screens[0];

  const stepScreen = () => {
    setActiveScreen((current) => (current + 1) % project.screens.length);
  };

  return (
    <Reveal
      className={`project-reveal project-reveal--${project.slug}`}
      delay={index * 100}
    >
      <article className={`project-card project-card--${project.slug}`}>
        <div
          className={`project-visual project-visual--${project.format} project-visual--${project.slug}`}
          data-parallax
          data-parallax-speed="0.055"
          data-cursor="Read case study"
        >
          <div className="project-screen-stack">
            {project.thumbnail ? (
              <Image
                src={project.thumbnail.src}
                alt={project.thumbnail.alt}
                fill
                sizes={
                  project.format === "desktop"
                    ? "(max-width: 700px) 100vw, 65vw"
                    : "(max-width: 700px) 100vw, 40vw"
                }
                className="project-screen is-active"
                priority={index === 0}
              />
            ) : (
              project.screens.map((screen, screenIndex) => (
                <Image
                  key={screen.src}
                  src={screen.src}
                  alt={screen.alt}
                  fill
                  sizes={
                    project.format === "desktop"
                      ? "(max-width: 700px) 100vw, 65vw"
                      : "(max-width: 700px) 100vw, 40vw"
                  }
                  className={`project-screen${activeScreen === screenIndex ? " is-active" : ""}`}
                  aria-hidden={activeScreen !== screenIndex}
                  priority={index === 0 && screenIndex === 0}
                />
              ))
            )}
          </div>
          <div className="project-visual-shade" aria-hidden="true" />
          {/* <span className="project-counter">
            {String(index + 1).padStart(2, "0")} / 03
          </span> */}
          {/* <span className="project-screen-title" aria-live="polite">
            {active?.title}
          </span> */}
          {/* <div className="project-screen-controls">
            <div
              className="project-screen-dots"
              aria-label="Choose a project screen"
            >
              {project.screens.map((screen, screenIndex) => (
                <button
                  key={screen.src}
                  type="button"
                  className={activeScreen === screenIndex ? "is-active" : ""}
                  aria-label={`Show ${screen.title}`}
                  aria-pressed={activeScreen === screenIndex}
                  onClick={() => setActiveScreen(screenIndex)}
                />
              ))}
            </div>
            <button
              className="project-screen-next"
              type="button"
              aria-label={`Next ${project.name} screen`}
              onClick={stepScreen}
            >
              <span aria-hidden="true">↗</span>
            </button>
          </div> */}

          <div className="project-copy">
            <div>
              <p className="project-discipline">{project.discipline}</p>
              <h3>{project.name}</h3>
              {/* <p className="project-description">{project.description}</p> */}
              {/* <ul
                className="project-tags"
                aria-label={`${project.name} disciplines`}
              >
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul> */}
            </div>
            <span className="project-open-indicator" aria-hidden="true">
              ↗
            </span>
          </div>
          <button
            type="button"
            className="project-open-trigger"
            aria-label={`Open ${project.name} case study`}
            aria-haspopup="dialog"
            data-cursor="Read case study"
            onClick={(event) =>
              onOpen(
                project,
                event.currentTarget.getBoundingClientRect(),
                event.currentTarget,
              )
            }
          />
        </div>
      </article>
    </Reveal>
  );
}

export default function PortfolioHome() {
  const [activeHref, setActiveHref] = useState("#work");
  const [activeProject, setActiveProject] = useState<{
    project: PortfolioProject | BrandingProject;
    origin: ProjectOrigin;
    opener: HTMLButtonElement;
  } | null>(null);
  const closeProjectModal = useCallback(() => setActiveProject(null), []);

  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    document.documentElement.classList.add("has-motion-reveals");
    return () =>
      document.documentElement.classList.remove("has-motion-reveals");
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-parallax]"),
    );
    let frame = 0;
    const state = new Map(elements.map((element) => [element, 0]));

    const update = () => {
      const viewportHeight = window.innerHeight;
      elements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const speed = Number(element.dataset.parallaxSpeed ?? "0.04");
        const distance =
          (rect.top + rect.height * 0.5 - viewportHeight * 0.5) * -speed;
        const clamped = Math.max(-32, Math.min(32, distance));
        const current = state.get(element) ?? 0;
        const next = current + (clamped - current) * 0.12;
        state.set(element, next);
        element.style.setProperty("--parallax-y", `${next.toFixed(2)}px`);
      });
      frame = window.requestAnimationFrame(update);
    };

    frame = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <header className="portfolio-header">
        <PillNav
          logo={
            <span className="portfolio-mascot-nav-anchor" aria-hidden="true">
              <GhostMascot shape="round" size={26} interactive />
            </span>
          }
          logoAlt="Sunil Kumar Reddy, back to top"
          logoHref="#top"
          items={NAV_ITEMS}
          activeHref={activeHref}
          onItemClick={(item) => {
            if (item.href) setActiveHref(item.href);
          }}
          theme="light"
          layout="split"
          size="sm"
          surface="glass"
          itemStyle="pill"
          hoverEffect="fill"
          indicator="dot"
          collapse="auto"
          ariaLabel="Main navigation"
          className="portfolio-pill-nav"
        />
      </header>

      <main className="portfolio-home" id="top">
        {/* <div className="portfolio-sticker-field" aria-hidden="true">
          {PORTFOLIO_STICKERS.map(({ name, Icon, position }) => (
            <span
              className={`portfolio-tool-sticker portfolio-tool-sticker--${position}`}
              key={name}
            >
              <Icon />
            </span>
          ))}
        </div> */}
        <div className="portfolio-shell">
          <section className="home-hero" aria-labelledby="home-title">
            <Reveal className="home-hero-title" delay={100}>
              <div className="home-hero-name-row">
                <h1 id="home-title">Sunil Kumar</h1>
                <p>
                  I make digital products feel clear, useful, and human — from
                  the first sketch to the finished interface.
                </p>
              </div>
            </Reveal>
            <Reveal className="home-hero-bottom" delay={200}>
              <HeroMusicPlayer />
              {/* <ArjunaButton
                href="mailto:vsunilkumarvzg@gmail.com"
                label="BOOK A CALL"
                className="home-hero-cta"
              /> */}
            </Reveal>
          </section>

          <section className="home-work" id="work" aria-labelledby="work-title">
            <div className="project-grid">
              {PROJECTS.map((project, index) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  index={index}
                  onOpen={(selectedProject, origin, opener) =>
                    setActiveProject({
                      project: selectedProject,
                      origin: {
                        left: origin.left,
                        top: origin.top,
                        width: origin.width,
                        height: origin.height,
                      },
                      opener,
                    })
                  }
                />
              ))}
            </div>
          </section>
        </div>

        <div className="portfolio-shell">
          <section
            className="home-branding"
            id="branding"
            aria-labelledby="branding-title"
          >
            <Reveal className="section-heading">
              <div>
                <p className="section-index">02 / Brand identities</p>
                <h2 id="branding-title">
                  Stories made <em>distinct.</em>
                </h2>
              </div>
              <p className="section-intro">
                A selection of identities shaped through strategy, typography,
                and thoughtful applications.
              </p>
            </Reveal>
            <Reveal className="branding-carousel-reveal" delay={100}>
              <BrandingProjectsCarousel
                onOpen={(project, origin, opener) =>
                  setActiveProject({
                    project,
                    origin: {
                      left: origin.left,
                      top: origin.top,
                      width: origin.width,
                      height: origin.height,
                    },
                    opener,
                  })
                }
              />
            </Reveal>
          </section>
        </div>

        <section
          className="home-graphic-section"
          id="graphic-design"
          aria-labelledby="graphic-title"
          data-parallax
          data-parallax-speed="0.025"
        >
          <Reveal className="section-heading">
            <div>
              <p className="section-index">03 / Graphic design</p>
              <h2 id="graphic-title">
                A collection <em>its own.</em>
              </h2>
            </div>
            <p className="section-intro">
              Identities, campaigns, and visual stories arranged as an
              interactive ring. Drag to explore; select a print to see more.
            </p>
          </Reveal>
          <div className="ombry-stage" data-cursor="Drag to explore">
            <OmbryGraphicRing embedded />
          </div>
        </section>

        <div className="portfolio-shell">
          <section
            className="home-landing-pages"
            id="landing-pages"
            aria-labelledby="landing-pages-title"
          >
            <Reveal className="section-heading">
              <div>
                <p className="section-index">05 / Interactive landing pages</p>
                <h2 id="landing-pages-title">
                  Built to <em>engage.</em>
                </h2>
              </div>
              <p className="section-intro">
                Explore {LANDING_PAGES.length} live campaign pages in an iPhone
                frame. Previews auto-scroll so you can see each experience in
                motion.
              </p>
            </Reveal>
            <LandingPagesShowcase />
          </section>
        </div>

        <div className="portfolio-shell">
          <section
            className="home-about"
            id="about"
            aria-labelledby="about-title"
          >
            <Reveal className="section-heading">
              <div>
                <p className="section-index">06 / A little about me</p>
                <h2 id="about-title">
                  Design should make the complicated feel <em>simple.</em>
                </h2>
              </div>
            </Reveal>
            <Reveal className="about-bento-reveal" delay={100}>
              <ShowcaseBento className="rounded-xl" />
            </Reveal>
          </section>

          <section
            className="home-contact"
            id="contact"
            aria-labelledby="contact-title"
          >
            <Reveal className="contact-row">
              <div>
                <p className="section-index">07 / Get in touch</p>
                <h2 id="contact-title">
                  Have a good problem to <em>solve?</em>
                </h2>
              </div>
              <ArjunaButton
                href="mailto:vsunilkumarvzg@gmail.com"
                label="LET'S TALK"
                className="arjuna-bento-cta"
              />
            </Reveal>
          </section>
        </div>
      </main>
      <OfflinePortfolioFooter />
      {activeProject && (
        <ProductDetailsModal
          project={activeProject.project}
          origin={activeProject.origin}
          opener={activeProject.opener}
          onClose={closeProjectModal}
        />
      )}
    </>
  );
}
