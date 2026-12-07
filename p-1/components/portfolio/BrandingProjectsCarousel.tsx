"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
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

const VISIBLE_PROJECTS = BRANDING_PROJECTS.slice(0, 7);
const TICKS_PER_SLIDE = 7;
const TICK_COUNT = (VISIBLE_PROJECTS.length - 1) * TICKS_PER_SLIDE + 1;

function bump(distance: number, sigma: number) {
  return Math.exp(-(distance * distance) / (2 * sigma * sigma));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function BrandingProjectsCarousel({
  onOpen,
}: BrandingProjectsCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(
    Math.floor(VISIBLE_PROJECTS.length / 2),
  );
  const dragRef = useRef({
    down: false,
    moved: false,
    startX: 0,
    startIndex: 0,
  });

  useEffect(() => {
    rootRef.current?.setAttribute("data-count", String(VISIBLE_PROJECTS.length));
  }, []);

  const moveTo = (index: number) => {
    setActiveIndex(clamp(index, 0, VISIBLE_PROJECTS.length - 1));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button === 0) {
      dragRef.current = {
        down: true,
        moved: false,
        startX: event.clientX,
        startIndex: activeIndex,
      };
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.down) return;
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 4) {
      drag.moved = true;
      rootRef.current?.setAttribute("data-dragging", "");
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.down) return;
    drag.down = false;
    rootRef.current?.removeAttribute("data-dragging");
    if (drag.moved) {
      const distance = event.clientX - drag.startX;
      moveTo(drag.startIndex - Math.round(distance / Math.max(180, stageRef.current?.clientWidth ? stageRef.current.clientWidth / 5 : 180)));
    }
  };

  const scaleAt = (distance: number) => 0.55 + 0.45 * bump(distance, 0.76);
  const widths = VISIBLE_PROJECTS.map((_, index) =>
    scaleAt(index - activeIndex),
  );
  const gap = 0.028;
  const offsets = [0];
  for (let index = 1; index < VISIBLE_PROJECTS.length; index += 1) {
    offsets[index] =
      offsets[index - 1] +
      (widths[index - 1] + widths[index]) / 2 +
      gap;
  }
  const anchorIndex = clamp(
    Math.floor(activeIndex),
    0,
    VISIBLE_PROJECTS.length - 2,
  );
  const anchor = offsets[anchorIndex];

  const handleCardClick = (
    event: ReactMouseEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (index !== activeIndex) {
      moveTo(index);
      return;
    }
    onOpen(
      VISIBLE_PROJECTS[index],
      event.currentTarget.getBoundingClientRect(),
      event.currentTarget,
    );
  };

  return (
    <div
      ref={rootRef}
      className="velox-wave-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Brand identity showcase"
      data-edge-fade="true"
      data-ruler="true"
      data-count={VISIBLE_PROJECTS.length}
      data-sound="false"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          moveTo(activeIndex + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          moveTo(activeIndex - 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          moveTo(0);
        } else if (event.key === "End") {
          event.preventDefault();
          moveTo(VISIBLE_PROJECTS.length - 1);
        }
      }}
    >
      <div
        ref={stageRef}
        className="velox-wave-carousel__stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <ul className="velox-wave-carousel__track">
          {VISIBLE_PROJECTS.map((project, index) => {
            const distance = Math.abs(index - activeIndex);
            const opacity = 1 - clamp((distance - 2.4) / 1.2, 0, 1);
            const slideStyle = {
              transform: `translateX(${(
                (offsets[index] - anchor) *
                100
              ).toFixed(2)}%) scale(${widths[index].toFixed(4)})`,
              opacity: opacity.toFixed(3),
              zIndex: 100 - Math.round(distance * 10),
              visibility: opacity < 0.01 ? "hidden" : "visible",
            } as CSSProperties;

            return (
              <li
                className="velox-wave-carousel__slide"
                key={project.slug}
                style={slideStyle}
              >
                <button
                  className="velox-wave-carousel__card"
                  type="button"
                  aria-current={index === activeIndex ? "true" : undefined}
                  aria-label={project.name}
                  data-cursor={index === activeIndex ? "View branding" : "Explore brand"}
                  onClick={(event) => handleCardClick(event, index)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="velox-wave-carousel__image"
                    src={project.cover.src}
                    alt=""
                    width="1120"
                    height="841"
                    draggable="false"
                  />
                  <span className="velox-wave-carousel__title">
                    {project.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div
        className="velox-wave-carousel__indicator"
        style={
          {
            "--ruler": `${TICK_COUNT * 8 - 6}px`,
          } as CSSProperties
        }
      >
        <div className="velox-wave-carousel__ruler" aria-hidden="true">
          {Array.from({ length: TICK_COUNT }, (_, index) => {
            const isMark = index % TICKS_PER_SLIDE === 0;
            const crest = activeIndex * TICKS_PER_SLIDE;
            const height =
              9 +
              17 * bump(index - crest, 2.1) +
              (isMark ? 7 : 0);
            const active = isMark
              ? clamp(1 - Math.abs(index / TICKS_PER_SLIDE - activeIndex), 0, 1)
              : 0;
            return (
              <span
                key={index}
                className={`velox-wave-carousel__tick${isMark ? " velox-wave-carousel__tick--mark" : ""}`}
                style={
                  {
                    transform: `scaleY(${(height / 33).toFixed(4)})`,
                    "--active": active.toFixed(3),
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
        <p className="velox-wave-carousel__label" aria-live="polite">
          <span className="velox-wave-carousel__bracket" aria-hidden="true">
            [
          </span>
          <span className="velox-wave-carousel__name">
            {VISIBLE_PROJECTS[activeIndex].name}
          </span>
          <span className="velox-wave-carousel__bracket" aria-hidden="true">
            ]
          </span>
        </p>
      </div>

      <span
        className="velox-wave-carousel__fade velox-wave-carousel__fade--start"
        aria-hidden="true"
      />
      <span
        className="velox-wave-carousel__fade velox-wave-carousel__fade--end"
        aria-hidden="true"
      />
    </div>
  );
}
