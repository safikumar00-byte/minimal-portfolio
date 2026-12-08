"use client";

import { useEffect, useRef } from "react";
import GhostMascot from "./GhostMascot";
import "./PortfolioMascotTransition.css";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(value: number) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

export default function PortfolioMascotTransition() {
  const mascotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      const hero = document.querySelector<HTMLElement>("[data-mascot-hero]");
      const nav = document.querySelector<HTMLElement>("[data-mascot-nav]");
      const mascot = mascotRef.current;
      if (!hero || !nav || !mascot) {
        frame = window.requestAnimationFrame(update);
        return;
      }

      const heroRect = hero.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      const progress = smoothstep(window.scrollY / 230);
      const heroCenterX = heroRect.left + heroRect.width / 2;
      const heroCenterY = heroRect.top + heroRect.height / 2;
      const navCenterX = navRect.left + navRect.width / 2;
      const navCenterY = navRect.top + navRect.height / 2;
      const x = heroCenterX + (navCenterX - heroCenterX) * progress;
      const y = heroCenterY + (navCenterY - heroCenterY) * progress;
      const size = 128 + (26 - 128) * progress;

      mascot.style.transform =
        `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      mascot.style.setProperty("--transition-size", `${size}px`);
      mascot.style.opacity =
        heroRect.bottom < -40 && progress > 0.98 ? "0.96" : "1";

      frame = window.requestAnimationFrame(update);
    };

    frame = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      ref={mascotRef}
      className="portfolio-mascot-transition"
      aria-hidden="true"
    >
      <GhostMascot
        shape="ghost"
        size={128}
        state="idle"
        shading="fabric"
        hat="none"
        glasses="none"
        furLength={5}
        interactive
      />
    </div>
  );
}
