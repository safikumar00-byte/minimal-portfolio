"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  BRANDING_PROJECTS,
  type BrandingProject,
} from "@/components/portfolio/branding-projects";

type ProjectOrigin = Pick<DOMRect, "left" | "top" | "width" | "height">;

type BrandingProjectsCarouselProps = {
  onOpen: (
    project: BrandingProject,
    origin: ProjectOrigin,
    opener: HTMLButtonElement,
  ) => void;
};

type CarouselState = {
  index: number;
  maxIndex: number;
  offset: number;
  maxOffset: number;
  stride: number;
};

const INITIAL_CAROUSEL_STATE: CarouselState = {
  index: 0,
  maxIndex: 0,
  offset: 0,
  maxOffset: 0,
  stride: 0,
};

export default function BrandingProjectsCarousel({
  onOpen,
}: BrandingProjectsCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [carousel, setCarousel] = useState(INITIAL_CAROUSEL_STATE);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      const firstSlide = track.querySelector<HTMLElement>(
        ".branding-project-slide",
      );
      if (!firstSlide) return;

      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      const stride = firstSlide.getBoundingClientRect().width + gap;
      const maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth);
      const maxIndex = stride > 0 ? Math.ceil(maxOffset / stride) : 0;

      setCarousel((current) => {
        const index = Math.min(current.index, maxIndex);
        const offset = index === maxIndex ? maxOffset : index * stride;
        if (
          current.index === index &&
          current.maxIndex === maxIndex &&
          current.offset === offset &&
          current.maxOffset === maxOffset &&
          current.stride === stride
        ) {
          return current;
        }

        return { index, maxIndex, offset, maxOffset, stride };
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const move = (direction: -1 | 1) => {
    setCarousel((current) => {
      const index = Math.max(
        0,
        Math.min(current.index + direction, current.maxIndex),
      );
      const offset =
        index === current.maxIndex
          ? current.maxOffset
          : Math.min(index * current.stride, current.maxOffset);
      return { ...current, index, offset };
    });
  };

  const trackStyle = {
    transform: `translate3d(-${carousel.offset}px, 0, 0)`,
  } as CSSProperties;

  return (
    <div className="branding-carousel">
      <div className="branding-carousel-window" ref={viewportRef}>
        <div
          className="branding-carousel-track"
          ref={trackRef}
          style={trackStyle}
        >
          {BRANDING_PROJECTS.map((project) => (
            <article className="branding-project-slide" key={project.slug}>
              <button
                type="button"
                className="branding-project-open"
                style={
                  {
                    "--branding-project-background": project.heroBackground,
                  } as CSSProperties
                }
                aria-label={`Open ${project.name} brand case study`}
                aria-haspopup="dialog"
                onClick={(event) =>
                  onOpen(
                    project,
                    event.currentTarget.getBoundingClientRect(),
                    event.currentTarget,
                  )
                }
              >
                <Image
                  src={project.cover.src}
                  alt={project.cover.alt}
                  fill
                  sizes="(max-width: 760px) 80vw, (max-width: 1440px) 32vw, 390px"
                  className="branding-project-cover"
                  style={{ objectFit: project.cover.fit ?? "cover" }}
                />
                <span
                  className="branding-project-image-shade"
                  aria-hidden="true"
                />
                <span className="branding-project-copy">
                  <span>{project.discipline}</span>
                  <span
                    className="branding-project-name"
                    role="heading"
                    aria-level={3}
                  >
                    {project.name}
                  </span>
                </span>
              </button>
            </article>
          ))}
        </div>
      </div>

      <div
        className="branding-carousel-controls"
        role="group"
        aria-label="Branding project navigation"
      >
        <span aria-live="polite">
          {String(
            Math.min(carousel.index + 1, BRANDING_PROJECTS.length),
          ).padStart(2, "0")}{" "}
          / {String(BRANDING_PROJECTS.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          aria-label="Previous branding projects"
          disabled={carousel.index === 0}
          onClick={() => move(-1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          aria-label="Next branding projects"
          disabled={carousel.index >= carousel.maxIndex}
          onClick={() => move(1)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
