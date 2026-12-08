"use client";

import { useEffect, useRef } from "react";
import GhostMascot from "./GhostMascot";
import "./PortfolioMascotTransition.css";

export default function PortfolioMascotTransition() {
  const mascotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("[data-mascot-nav]");
    const mascot = mascotRef.current;
    if (!nav || !mascot) return;

    const update = () => {
      const navRect = nav.getBoundingClientRect();
      const size = Math.min(navRect.width, navRect.height);
      if (!size) return;

      mascot.style.transform = `translate3d(${
        navRect.left + navRect.width / 2
      }px, ${navRect.top + navRect.height / 2}px, 0) translate(-50%, -50%)`;
      mascot.style.setProperty("--transition-size", `${size}px`);
      mascot.dataset.atNav = "true";
      mascot.style.opacity = "1";
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    window.addEventListener("resize", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={mascotRef}
      className="portfolio-mascot-transition"
      data-at-nav="true"
      aria-hidden="true"
    >
      <GhostMascot
        shape="ghost"
        size={26}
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
