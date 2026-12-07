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
import BrandingProjectsCarousel from "@/components/portfolio/BrandingProjectsCarousel";
import LandingPagesShowcase from "@/components/portfolio/LandingPagesShowcase";
import { LANDING_PAGES } from "@/components/portfolio/landing-page-data";
import ProductDetailsModal from "@/components/portfolio/ProductDetailsModal";
import HeroMusicPlayer from "@/components/portfolio/HeroMusicPlayer";
import ArjunaButton from "@/components/portfolio/ArjunaButton";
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

const PROJECTS: PortfolioProject[] = [
  {
    slug: "cvm-hrm",
    name: "Core Volt Matrix",
    discipline: "Web platform · Enterprise",
    description:
      "An HR platform bringing team operations, onboarding, and approvals into one clear workspace.",
    tags: ["Product design", "HRMS", "Web app"],
    format: "desktop",
    details: PROJECT_CASE_STUDIES["cvm-hrm"],
    screens: [
      {
        src: "/projects/cvm-hrm/screen-01.jpg",
        alt: "Core Volt Matrix HR dashboard",
        title: "HR dashboard",
      },
      {
        src: "/projects/cvm-hrm/screen-02.jpg",
        alt: "Core Volt Matrix employee onboarding overview",
        title: "Onboarding",
      },
      {
        src: "/projects/cvm-hrm/screen-03.jpg",
        alt: "Core Volt Matrix HR approvals queue",
        title: "HR approvals",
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
        src: "/projects/turbopaisa/screen-01.jpg",
        alt: "TurboPaisa rewards dashboard",
        title: "Rewards dashboard",
      },
      {
        src: "/projects/turbopaisa/screen-02.jpg",
        alt: "TurboPaisa wallet balance and account overview",
        title: "Wallet",
      },
      {
        src: "/projects/turbopaisa/screen-03.jpg",
        alt: "TurboPaisa spin wheel game",
        title: "Spin wheel",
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
        src: "/projects/credbuddha/screen-01.jpg",
        alt: "CredBuddha loan discovery dashboard",
        title: "Loan discovery",
      },
      {
        src: "/projects/credbuddha/screen-02.jpg",
        alt: "CredBuddha loan offers",
        title: "Loan offers",
      },
      {
        src: "/projects/credbuddha/screen-03.jpg",
        alt: "CredBuddha approved loan outcome",
        title: "Application outcome",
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
        >
          <div className="project-screen-stack">
            {project.screens.map((screen, screenIndex) => (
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
            ))}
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

  return (
    <>
      <header className="portfolio-header">
        <PillNav
          logo={<span className="portfolio-monogram">SK</span>}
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
        <div className="portfolio-shell">
          <section className="home-hero" aria-labelledby="home-title">
            <Reveal className="home-hero-top">
              {/* <p>Independent designer &amp; builder</p> */}
              <span>
                <i aria-hidden="true" />
                Available for thoughtful collaborations
              </span>
            </Reveal>
            <Reveal className="home-hero-title" delay={100}>
              <div className="home-hero-name-row">
                <h1 id="home-title">Sunil Kumar</h1>
                <HeroMusicPlayer />
              </div>
            </Reveal>
            <Reveal className="home-hero-bottom" delay={200}>
              <p>
                I make digital products feel clear, useful, and human — from the
                first sketch to the finished interface.
              </p>
              <ArjunaButton
                href="mailto:vsunilkumarvzg@gmail.com"
                label="BOOK A CALL"
                className="home-hero-cta"
              />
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
          <div className="ombry-stage">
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
                className="home-contact-cta"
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
