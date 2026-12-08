"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { ProjectCaseStudyDetails } from "./project-details";

type ProjectDetailsModalProject = {
  slug: string;
  name: string;
  discipline: string;
  format: "mobile" | "desktop" | "brand";
  heroBackground?: string;
  thumbnail?: {
    src: string;
    alt: string;
  };
  screens: {
    src: string;
    alt: string;
    title: string;
    fit?: "cover" | "contain";
  }[];
  details: ProjectCaseStudyDetails;
};

type ProjectOrigin = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type ProductDetailsModalProps = {
  project: ProjectDetailsModalProject;
  origin: ProjectOrigin;
  opener: HTMLButtonElement;
  onClose: () => void;
};

export default function ProductDetailsModal({
  project,
  origin,
  opener,
  onClose,
}: ProductDetailsModalProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const isClosingRef = useRef(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const metadata =
    project.details.metadata ??
    [
      project.details.role
        ? { label: "Role", value: project.details.role }
        : null,
      project.details.timeline
        ? { label: "Timeline", value: project.details.timeline }
        : null,
      project.details.status
        ? { label: "Status", value: project.details.status }
        : null,
      project.details.tools?.length
        ? { label: "Tools", value: project.details.tools.join(" · ") }
        : null,
    ].filter((item): item is { label: string; value: string } => item !== null);

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;

    isClosingRef.current = true;
    setIsExpanded(false);
    const closeDelay = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0
      : 680;
    closeTimerRef.current = window.setTimeout(onClose, closeDelay);
  }, [onClose]);

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    let hasExpanded = false;
    const revealPanel = () => {
      if (hasExpanded) return;
      hasExpanded = true;
      window.clearTimeout(fallbackTimer);
      setIsExpanded(true);
    };
    const fallbackTimer = window.setTimeout(revealPanel, 120);
    const animationFrame = window.requestAnimationFrame(revealPanel);

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(fallbackTimer);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      window.removeEventListener("keydown", handleKeyDown);
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
      if (opener.isConnected) opener.focus();
    };
  }, [handleClose, opener]);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element) return;

    const scrollableHeight = element.scrollHeight - element.clientHeight;
    setReadProgress(
      scrollableHeight > 0 ? element.scrollTop / scrollableHeight : 0,
    );
  };

  const panelStyle = {
    "--project-origin-left": `${origin.left}px`,
    "--project-origin-top": `${origin.top}px`,
    "--project-origin-width": `${origin.width}px`,
    "--project-origin-height": `${origin.height}px`,
    "--project-hero-background": project.heroBackground,
  } as CSSProperties;

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <div
        className={`project-details-backdrop${isExpanded ? " is-open" : ""}`}
        aria-hidden="true"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) handleClose();
        }}
      />
      <section
        ref={panelRef}
        className={`project-details-panel project-details-panel--${project.slug}${isExpanded ? " is-open" : ""}`}
        style={panelStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-details-title"
        aria-describedby="project-details-lead"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div
          className="project-details-progress"
          aria-hidden="true"
          style={{ transform: `scaleX(${readProgress})` }}
        />
        <button
          ref={closeButtonRef}
          type="button"
          className="project-details-close"
          onClick={handleClose}
          aria-label={`Close ${project.name} case study`}
        >
          <span aria-hidden="true">×</span>
        </button>

        <div
          ref={scrollRef}
          className="project-details-scroll"
          onScroll={handleScroll}
        >
          <header
            className={`project-details-hero project-details-hero--${project.format === "brand" ? "brand" : project.slug}`}
          >
            <div className="project-details-hero-meta">
              <span>{project.discipline}</span>
              <span>{project.details.year ?? "Selected identity"}</span>
            </div>
            <div
              className={`project-details-hero-screens project-details-hero-screens--${project.format}`}
              aria-hidden="true"
            >
              {project.thumbnail ? (
                <Image
                  src={project.thumbnail.src}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 84vw, 760px"
                  style={{ objectFit: "contain" }}
                />
              ) : (
                project.screens.map((screen, index) => (
                <div
                  className="project-details-hero-screen"
                  key={screen.src}
                  style={{ "--screen-index": index } as CSSProperties}
                >
                  <Image
                    src={screen.src}
                    alt=""
                    fill
                    sizes="(max-width: 760px) 28vw, 180px"
                    priority={index === 0}
                    style={{ objectFit: screen.fit ?? "contain" }}
                  />
                </div>
                ))
              )}
            </div>
            <div className="project-details-hero-title">
              <p>Selected work / Case study</p>
              <h1>{project.name}</h1>
            </div>
          </header>

          <div className="project-details-content">
            <div className="project-details-intro">
              <p className="project-details-eyebrow">
                {project.details.typeLabel ?? "Product design"} /{" "}
                {project.details.year ?? project.discipline}
              </p>
              <h2 id="project-details-title">{project.name}</h2>
              <p id="project-details-lead">{project.details.lead}</p>
            </div>

            {project.details.overview.length > 0 && (
              <section
                className="project-details-overview"
                aria-labelledby="project-overview-title"
              >
                <h3 id="project-overview-title">Overview</h3>
                <div>
                  {project.details.overview.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            )}

            {metadata.length > 0 && (
              <dl className="project-details-meta">
                {metadata.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {project.details.highlights &&
              project.details.highlights.length > 0 && (
                <section
                  className="project-details-highlights"
                  aria-labelledby="project-highlights-title"
                >
                  <div className="project-details-section-heading">
                    <p className="project-details-eyebrow">At a glance</p>
                    <h3 id="project-highlights-title">Project highlights</h3>
                  </div>
                  <div className="project-details-highlight-grid">
                    {project.details.highlights.map((highlight) => (
                      <article key={highlight.value}>
                        <h4>{highlight.value}</h4>
                        <p>{highlight.label}</p>
                      </article>
                    ))}
                  </div>
                </section>
              )}

            {project.details.solution &&
              project.details.solution.blocks.length > 0 && (
                <section
                  className="project-details-solution"
                  aria-labelledby="project-solution-title"
                >
                  <div className="project-details-section-heading">
                    <p className="project-details-eyebrow">The solution</p>
                    <h3 id="project-solution-title">
                      {project.details.solution.lead ?? "Product experience"}
                    </h3>
                  </div>
                  <div className="project-details-solution-grid">
                    {project.details.solution.blocks.map((block) => (
                      <article key={block.subheading ?? block.lead}>
                        {block.subheading && <h4>{block.subheading}</h4>}
                        {block.lead && (
                          <p className="project-details-solution-lead">
                            {block.lead}
                          </p>
                        )}
                        {block.body.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        {block.images && block.images.length > 0 && (
                          <div
                            className={`project-details-solution-images project-details-solution-images--${block.images.length}`}
                          >
                            {block.images.map((image) => (
                              <figure key={image.src}>
                                <div className="project-details-solution-image">
                                  <Image
                                    src={image.src}
                                    alt={image.alt}
                                    fill
                                    sizes={
                                      block.images!.length === 1
                                        ? "84vw"
                                        : "(max-width: 760px) 84vw, 30vw"
                                    }
                                    style={{
                                      objectFit:
                                        project.format === "desktop"
                                          ? "cover"
                                          : "contain",
                                    }}
                                  />
                                </div>
                                <figcaption>{image.title}</figcaption>
                              </figure>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              )}

            {project.details.behindTheBuild &&
              project.details.behindTheBuild.paragraphs.length > 0 && (
                <section
                  className="project-details-story"
                  aria-labelledby="project-build-title"
                >
                  <div className="project-details-section-heading">
                    <p className="project-details-eyebrow">Behind the build</p>
                    <h3 id="project-build-title">
                      {project.details.behindTheBuild.lead ?? "Process"}
                    </h3>
                  </div>
                  {project.details.behindTheBuild.paragraphs.map(
                    (paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ),
                  )}
                  {project.details.behindTheBuild.note && (
                    <small>{project.details.behindTheBuild.note}</small>
                  )}
                </section>
              )}

            {project.details.reflection &&
              project.details.reflection.paragraphs.length > 0 && (
                <section
                  className="project-details-story project-details-reflection"
                  aria-labelledby="project-reflection-title"
                >
                  <div className="project-details-section-heading">
                    <p className="project-details-eyebrow">Reflection</p>
                    <h3 id="project-reflection-title">
                      {project.details.reflection.lead ?? "What I learned"}
                    </h3>
                  </div>
                  {project.details.reflection.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>
              )}

            {project.details.deliverables &&
              project.details.deliverables.length > 0 && (
                <section
                  className="project-details-deliverables"
                  aria-labelledby="project-deliverables-title"
                >
                  <div className="project-details-section-heading">
                    <p className="project-details-eyebrow">Identity scope</p>
                    <h3 id="project-deliverables-title">
                      Brand system deliverables
                    </h3>
                  </div>
                  <ul>
                    {project.details.deliverables.map((deliverable) => (
                      <li key={deliverable}>{deliverable}</li>
                    ))}
                  </ul>
                </section>
              )}

            <section
              className="project-details-gallery"
              aria-labelledby="project-gallery-title"
            >
              <div className="project-details-section-heading">
                <p className="project-details-eyebrow">
                  {project.details.galleryEyebrow ?? "Selected screens"}
                </p>
                <h3 id="project-gallery-title">
                  {project.details.galleryTitle ?? "Inside the product"}
                </h3>
              </div>
              <div
                className={`project-details-gallery-grid project-details-gallery-grid--${project.format}`}
              >
                {project.screens.map((screen) => (
                  <figure key={screen.src}>
                    <div
                      className="project-details-gallery-image"
                      data-fit={screen.fit ?? "contain"}
                    >
                      <Image
                        src={screen.src}
                        alt={screen.alt}
                        fill
                        sizes="(max-width: 760px) 84vw, 30vw"
                      />
                    </div>
                    <figcaption>{screen.title}</figcaption>
                  </figure>
                ))}
              </div>
            </section>

            {project.details.prototypeUrl && (
              <section
                className="project-details-prototype"
                aria-labelledby="project-prototype-title"
              >
                <div className="project-details-section-heading">
                  <p className="project-details-eyebrow">Interactive prototype</p>
                  <h3 id="project-prototype-title">Explore the product</h3>
                </div>
                <iframe
                  className="project-details-prototype-frame"
                  src={project.details.prototypeUrl}
                  title={`${project.name} interactive prototype`}
                  loading="lazy"
                  allowFullScreen
                />
              </section>
            )}

            {project.details.figmaUrl && (
              <a
                className="project-details-figma-link"
                href={project.details.figmaUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {project.details.ctaLabel ?? "Explore the design in Figma"}{" "}
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </>,
    document.body,
  );
}
