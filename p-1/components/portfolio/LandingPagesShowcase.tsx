"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  LANDING_PAGE_CATEGORIES,
  LANDING_PAGES,
  type LandingPageCategory,
} from "@/components/portfolio/landing-page-data";

type CategoryFilter = "all" | LandingPageCategory;

const AUTO_SCROLL_MESSAGE = "portfolio:landing-auto-scroll";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const LANDING_PAGE_VIEWPORT_WIDTH = 400;
const LANDING_PAGE_VIEWPORT_HEIGHT = 800;

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerMotionPreference() {
  return true;
}

export default function LandingPagesShowcase() {
  const framesRef = useRef(new Map<string, HTMLIFrameElement>());
  const marqueeRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeGroupRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("all");
  const [activePageId, setActivePageId] = useState(LANDING_PAGES[0].id);
  const [marqueeCopies, setMarqueeCopies] = useState(2);
  const [autoScrollOverride] = useState<boolean | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    getServerMotionPreference,
  );
  const autoScrollEnabled = autoScrollOverride ?? !prefersReducedMotion;

  const activePages = useMemo(
    () =>
      selectedCategory === "all"
        ? LANDING_PAGES
        : LANDING_PAGES.filter((page) => page.category === selectedCategory),
    [selectedCategory],
  );
  const activeIndex = Math.max(
    0,
    activePages.findIndex((page) => page.id === activePageId),
  );
  const activePage = activePages[activeIndex] ?? LANDING_PAGES[0];
  const marqueePages = useMemo(
    () => [
      ...activePages.slice(activeIndex),
      ...activePages.slice(0, activeIndex),
    ],
    [activeIndex, activePages],
  );
  const marqueeDuration = Math.max(32, marqueePages.length * 7);

  useEffect(() => {
    const stage = marqueeRef.current;
    const track = marqueeTrackRef.current;
    const group = marqueeGroupRef.current;
    if (!stage || !track || !group) return;

    const updateMarquee = () => {
      const stageWidth = stage.clientWidth;
      const groupWidth = group.getBoundingClientRect().width;
      if (!stageWidth || !groupWidth) return;

      track.style.setProperty("--landing-marquee-distance", `-${groupWidth}px`);
      const requiredCopies = Math.max(2, Math.ceil(stageWidth / groupWidth) + 1);
      setMarqueeCopies((current) =>
        current === requiredCopies ? current : requiredCopies,
      );
    };

    const observer = new ResizeObserver(updateMarquee);
    observer.observe(stage);
    observer.observe(group);
    updateMarquee();

    return () => observer.disconnect();
  }, [marqueePages]);

  useEffect(() => {
    const fitFrames = () => {
      framesRef.current.forEach((frame) => {
        const screen = frame?.parentElement;
        if (!frame || !screen || !screen.clientWidth || !screen.clientHeight) {
          return;
        }

        const availableHeight = Math.max(0, screen.clientHeight - 30);
        const scale = Math.min(
          screen.clientWidth / LANDING_PAGE_VIEWPORT_WIDTH,
          availableHeight / LANDING_PAGE_VIEWPORT_HEIGHT,
        );
        if (scale > 0) {
          frame.style.setProperty("--landing-page-scale", String(scale));
        }
      });
    };

    const observer = new ResizeObserver(fitFrames);
    framesRef.current.forEach((frame) => {
      const screen = frame.parentElement;
      if (screen) observer.observe(screen);
    });
    fitFrames();

    return () => observer.disconnect();
  }, [marqueeCopies, marqueePages]);

  useEffect(() => {
    framesRef.current.forEach((frame, frameKey) => {
      frame?.contentWindow?.postMessage(
        {
          type: AUTO_SCROLL_MESSAGE,
          enabled: autoScrollEnabled && frameKey === `0:${activePage.id}`,
        },
        "*",
      );
    });
  }, [activePage.id, autoScrollEnabled, marqueeCopies, marqueePages]);

  const chooseCategory = (category: CategoryFilter) => {
    setSelectedCategory(category);
    const firstPage =
      category === "all"
        ? LANDING_PAGES[0]
        : LANDING_PAGES.find((page) => page.category === category);
    if (firstPage) setActivePageId(firstPage.id);
  };

  const choosePage = (pageId: string) => {
    setActivePageId(pageId);
  };

  return (
    <section
      className="landing-pages-showcase"
      aria-label="Interactive landing page previews"
    >
      <div className="landing-pages-toolbar">
        <div
          className="landing-category-filters"
          role="group"
          aria-label="Filter landing pages by category"
        >
          <button
            type="button"
            className={selectedCategory === "all" ? "is-active" : ""}
            aria-pressed={selectedCategory === "all"}
            onClick={() => chooseCategory("all")}
          >
            All <span>{LANDING_PAGES.length}</span>
          </button>
          {LANDING_PAGE_CATEGORIES.map((category) => {
            const count = LANDING_PAGES.filter(
              (page) => page.category === category,
            ).length;
            return (
              <button
                type="button"
                className={selectedCategory === category ? "is-active" : ""}
                aria-pressed={selectedCategory === category}
                key={category}
                onClick={() => chooseCategory(category)}
              >
                {category} <span>{count}</span>
              </button>
            );
          })}
        </div>

        <label className="landing-page-select">
          <span>Jump to a page</span>
          <select
            value={activePage.id}
            onChange={(event) => choosePage(event.currentTarget.value)}
          >
            {activePages.map((page) => (
              <option key={page.id} value={page.id}>
                {page.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="landing-preview-layout">
        <div
          className="landing-preview-stage"
          role="region"
          aria-label="Landing page previews. Hover or focus to pause the marquee."
          ref={marqueeRef}
          data-cursor="Explore page"
          data-parallax
          data-parallax-speed="0.035"
        >
          <div className="landing-preview-marquee">
            <div
              className="landing-marquee-track"
              ref={marqueeTrackRef}
              style={{ animationDuration: `${marqueeDuration}s` }}
            >
              {Array.from({ length: marqueeCopies }, (_, copyIndex) => {
                const isDuplicate = copyIndex > 0;
                return (
                  <div
                    className="landing-marquee-group"
                    key={`copy-${copyIndex}`}
                    ref={copyIndex === 0 ? marqueeGroupRef : undefined}
                    aria-hidden={isDuplicate}
                  >
                    {marqueePages.map((page) => {
                      const frameKey = `${copyIndex}:${page.id}`;
                      const isSelected = page.id === activePage.id;
                      return (
                        <div
                          className="landing-phone"
                          key={frameKey}
                        >
                          <div className="landing-phone-frame">
                            <span
                              className="landing-phone-camera"
                              aria-hidden="true"
                            />
                            <div className="landing-phone-screen">
                              <div
                                className="landing-phone-status"
                                aria-hidden="true"
                              >
                                <span>9:41</span>
                                <span className="landing-phone-status-icons">
                                  <svg viewBox="0 0 16 13" fill="currentColor">
                                    <path d="M1 8h2v4H1zm4-2h2v6H5zm4-3h2v9H9zm4-2h2v11h-2z" />
                                  </svg>
                                  <svg viewBox="0 0 16 13" fill="none">
                                    <path
                                      d="M1.5 4.5a9.2 9.2 0 0 1 13 0M4 7a5.7 5.7 0 0 1 8 0m-5.8 2.7a2.6 2.6 0 0 1 3.6 0"
                                      stroke="currentColor"
                                      strokeLinecap="round"
                                      strokeWidth="1.7"
                                    />
                                    <circle
                                      cx="8"
                                      cy="11.5"
                                      r="1"
                                      fill="currentColor"
                                    />
                                  </svg>
                                  <svg viewBox="0 0 22 13" fill="none">
                                    <rect
                                      x="1"
                                      y="1"
                                      width="18"
                                      height="11"
                                      rx="2.5"
                                      stroke="currentColor"
                                    />
                                    <rect
                                      x="3"
                                      y="3"
                                      width="13"
                                      height="7"
                                      rx="1"
                                      fill="currentColor"
                                    />
                                    <path
                                      d="M20.5 4.5v4"
                                      stroke="currentColor"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                </span>
                              </div>
                              <iframe
                                ref={(frame) => {
                                  if (frame) {
                                    framesRef.current.set(frameKey, frame);
                                  } else {
                                    framesRef.current.delete(frameKey);
                                  }
                                }}
                                src={page.src}
                                title={
                                  isDuplicate
                                    ? `${page.title} repeated preview`
                                    : `${page.title} live preview`
                                }
                                aria-hidden={isDuplicate}
                                tabIndex={isDuplicate ? -1 : 0}
                                loading={
                                  !isDuplicate && isSelected ? "eager" : "lazy"
                                }
                                sandbox="allow-scripts allow-forms"
                                referrerPolicy="no-referrer"
                                onLoad={(event) =>
                                  event.currentTarget.contentWindow?.postMessage(
                                    {
                                      type: AUTO_SCROLL_MESSAGE,
                                      enabled:
                                        autoScrollEnabled &&
                                        frameKey === `0:${activePage.id}`,
                                    },
                                    "*",
                                  )
                                }
                              />
                            </div>
                            <span
                              className="landing-phone-home"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
