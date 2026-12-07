"use client";

import Image from "next/image";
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

type ShowcaseBentoProps = {
  className?: string;
};

const mosaicImages = [
  "/brand-gallery/sfx-forex/sfx-forex-application-social-media-avatar-01.jpg",
  "/brand-gallery/lunex/lunex-logo-primary-monogram-gold-01.png",
  "/projects/cvm-hrm/screen-01.jpg",
];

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

export function ShowcaseBento({ className = "" }: ShowcaseBentoProps) {
  return (
    <div className={`showcase-bento ${className}`}>
      <h3 className="showcase-bento__heading">
        Built for Work That <em>Moves</em>
      </h3>

      <article className="showcase-bento__card showcase-bento__card--makers">
        <div className="showcase-bento__mosaic" aria-label="Selected portfolio previews">
          {Array.from({ length: 15 }, (_, index) => {
            const imageIndex = index % 3;
            const image = mosaicImages[imageIndex];
            const showImage =
              index === 4 || index === 7 || index === 8 || index === 11;
            return (
              <div
                className={`showcase-bento__mosaic-tile${showImage ? " has-image" : ""}`}
                key={index}
              >
                {showImage && (
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="76px"
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="showcase-bento__makers-copy">
          <p>Get to know the designer</p>
          <a href="mailto:vsunilkumarvzg@gmail.com">
            <span className="showcase-bento__mail-icon" aria-hidden="true">@</span>
            Start a conversation
          </a>
        </div>
      </article>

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
          <span>Tools I use</span>
          <div className="showcase-bento__tool-list" aria-label="Design and development tools">
            {designTools.map(([name, Icon]) => (
              <i key={name} title={name} aria-label={name}>
                <Icon aria-hidden="true" />
              </i>
            ))}
          </div>
        </article>

        <article className="showcase-bento__card showcase-bento__card--featured">
          <h4>Core Volt Matrix</h4>
          <blockquote>
            “A clear HR workspace that brings team operations, onboarding,
            and approvals into one focused experience.”
          </blockquote>
          <p>
            <strong>Sunil Kumar Reddy</strong> / Product Designer
          </p>
          <div className="showcase-bento__pagination" aria-hidden="true">
            <i className="is-active" />
            <i />
            <i />
          </div>
        </article>
      </div>

      <article className="showcase-bento__card showcase-bento__card--technologies">
        <p>Frameworks &amp; technologies</p>
        <div className="showcase-bento__technology-list" aria-label="Frameworks and technologies">
          {technologies.map(([name, Icon]) => (
            <i key={name} title={name} aria-label={name}>
              <Icon aria-hidden="true" />
            </i>
          ))}
        </div>
      </article>
    </div>
  );
}
