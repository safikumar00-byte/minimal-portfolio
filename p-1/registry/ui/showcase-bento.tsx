"use client";

import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  SiFigma,
  SiFramer,
  SiLottiefiles,
  SiReact,
  SiNextdotjs,
  SiExpo,
  SiTypescript,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiShadcnui,
  SiGreensock,
  SiNodedotjs,
  SiExpress,
  SiSupabase,
  SiFirebase,
  SiMongodb,
  SiMysql,
  SiGit,
  SiGithub,
} from "react-icons/si";
import {
  LuPenTool,
  LuPanelsTopLeft,
  LuPalette,
  LuWandSparkles,
  LuLayoutGrid,
  LuMousePointer2,
  LuShapes,
  LuSmartphone,
  LuNetwork,
} from "react-icons/lu";
import { ProfileCard } from "@/registry/ui/profile-card";

type ShowcaseBentoProps = {
  className?: string;
};

const designTools: readonly [string, IconType][] = [
  ["Figma", SiFigma],
  ["FigJam", LuPanelsTopLeft],
  ["Photoshop", LuPalette],
  ["Illustrator", LuPenTool],
  ["After Effects", LuWandSparkles],
  ["Adobe XD", LuLayoutGrid],
  ["Framer", SiFramer],
  ["ProtoPie", LuMousePointer2],
  ["Balsamiq", LuShapes],
  ["Canva", LuPalette],
  ["LottieFiles", SiLottiefiles],
];

const technologies: readonly [string, IconType][] = [
  ["React.js", SiReact],
  ["Next.js", SiNextdotjs],
  ["React Native", SiReact],
  ["Expo", SiExpo],
  ["NativeWind", LuSmartphone],
  ["TypeScript", SiTypescript],
  ["JavaScript", SiJavascript],
  ["HTML5", SiHtml5],
  ["CSS3", SiCss],
  ["Tailwind CSS", SiTailwindcss],
  ["ShadCN UI", SiShadcnui],
  ["GSAP", SiGreensock],
  ["Framer Motion", SiFramer],
  ["Node.js", SiNodedotjs],
  ["Express.js", SiExpress],
  ["REST APIs", LuNetwork],
  ["Supabase", SiSupabase],
  ["Firebase", SiFirebase],
  ["MongoDB", SiMongodb],
  ["MySQL", SiMysql],
  ["Git", SiGit],
  ["GitHub", SiGithub],
];

const featuredCards = [
  {
    title: "Project One",
    quote: "Add a short project highlight or client quote here.",
    author: "Name",
    role: "Role",
  },
  {
    title: "Project Two",
    quote: "Replace this placeholder with a project summary or testimonial.",
    author: "Name",
    role: "Role",
  },
  {
    title: "Project Three",
    quote: "Add another project highlight or client quote here.",
    author: "Name",
    role: "Role",
  },
];

export function ShowcaseBento({ className = "" }: ShowcaseBentoProps) {
  const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const activeFeatured = featuredCards[activeFeaturedIndex];

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const updateMotionPreference = () =>
      setPrefersReducedMotion(motionPreference.matches);
    const updatePageVisibility = () =>
      setIsPageVisible(document.visibilityState === "visible");

    updateMotionPreference();
    updatePageVisibility();
    motionPreference.addEventListener("change", updateMotionPreference);
    document.addEventListener("visibilitychange", updatePageVisibility);

    return () => {
      motionPreference.removeEventListener("change", updateMotionPreference);
      document.removeEventListener("visibilitychange", updatePageVisibility);
    };
  }, []);

  return (
    <div className={`showcase-bento ${className}`}>
      <ProfileCard
        name="Sunil Kumar Reddy"
        handle="@sunilkumarvzg"
        avatar="SK"
        bio="I design clear, useful digital experiences across product, fintech, and brand."
        stats={[
          { value: "3+", label: "Years experience" },
          { value: "UI/UX", label: "Focus" },
        ]}
        link={{ href: "mailto:vsunilkumarvzg@gmail.com", label: "LET'S TALK" }}
      />

      <article className="showcase-bento__card showcase-bento__card--count">
        <strong>3+</strong>
        <p>Years of experience</p>
        <span>
          UI/UX, graphic design, frontend development, fintech, and enterprise
          product experiences.
        </span>
      </article>

      <div className="showcase-bento__right">
        <article className="showcase-bento__card showcase-bento__card--tools">
          {/* <span>Tools I use</span> */}
          <div
            className="showcase-bento__tool-list"
            aria-label="Design and development tools"
          >
            <div className="showcase-bento__marquee-track">
              <div className="showcase-bento__marquee-group">
                {designTools.map(([name, Icon]) => (
                  <span className="showcase-bento-frameworks" key={name}>
                    <i title={name} aria-hidden="true">
                      <Icon aria-hidden="true" />
                    </i>
                    <span>{name}</span>
                  </span>
                ))}
              </div>
              <div
                className="showcase-bento__marquee-group showcase-bento__marquee-group--duplicate"
                aria-hidden="true"
              >
                {designTools.map(([name, Icon]) => (
                  <span className="showcase-bento-frameworks" key={name}>
                    <i title={name} aria-hidden="true">
                      <Icon aria-hidden="true" />
                    </i>
                    <span>{name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </article>

        <article
          className="showcase-bento__card showcase-bento__card--featured"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsPaused(false);
            }
          }}
        >
          <h4>{activeFeatured.title}</h4>
          <blockquote>“{activeFeatured.quote}”</blockquote>
          <p>
            <strong>{activeFeatured.author}</strong> / {activeFeatured.role}
          </p>
          <div
            className={`showcase-bento__pagination${isPaused || !isPageVisible ? " is-paused" : ""}${prefersReducedMotion ? " is-static" : ""}`}
            role="group"
            aria-label="Choose a featured project"
          >
            {featuredCards.map((card, index) => (
              <button
                key={card.title}
                type="button"
                className={index === activeFeaturedIndex ? "is-active" : ""}
                aria-label={`Show ${card.title}`}
                aria-current={index === activeFeaturedIndex ? "true" : undefined}
                aria-pressed={index === activeFeaturedIndex}
                onClick={() => setActiveFeaturedIndex(index)}
                onAnimationEnd={(event) => {
                  if (
                    event.target === event.currentTarget &&
                    index === activeFeaturedIndex &&
                    !prefersReducedMotion &&
                    isPageVisible
                  ) {
                    setActiveFeaturedIndex(
                      (current) => (current + 1) % featuredCards.length,
                    );
                  }
                }}
              />
            ))}
          </div>
        </article>
      </div>

      <article className="showcase-bento__card showcase-bento__card--technologies">
        <p>Tools i use</p>
        <div
          className="showcase-bento__technology-list"
          aria-label="Frameworks and technologies"
        >
          <div className="showcase-bento__marquee-track">
            <div className="showcase-bento__marquee-group">
              {technologies.map(([name, Icon]) => (
                <i key={name} title={name} aria-label={name}>
                  <Icon aria-hidden="true" />
                </i>
              ))}
            </div>
            <div
              className="showcase-bento__marquee-group showcase-bento__marquee-group--duplicate"
              aria-hidden="true"
            >
              {technologies.map(([name, Icon]) => (
                <i key={name} title={name}>
                  <Icon aria-hidden="true" />
                </i>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
