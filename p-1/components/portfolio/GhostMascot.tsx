"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./GhostMascot.css";

export default function GhostMascot({
  size = 128,
  interactive = true,
}: {
  size?: number;
  interactive?: boolean;
}) {
  const mascotRef = useRef<HTMLDivElement>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!interactive) return;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = mascotRef.current?.getBoundingClientRect();
      if (!rect) return;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const distance = Math.max(rect.width, 1);
      setPupil({
        x: Math.max(-7, Math.min(7, (dx / distance) * 12)),
        y: Math.max(-7, Math.min(7, (dy / distance) * 12)),
      });
    };

    const reset = () => setPupil({ x: 0, y: 0 });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", reset);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("mouseleave", reset);
    };
  }, [interactive]);

  return (
    <div
      ref={mascotRef}
      className="ghost-mascot"
      style={{ "--ghost-size": `${size}px` } as CSSProperties}
      aria-label="Ghost mascot"
      role="img"
    >
      <svg
        className="ghost-mascot__art"
        viewBox="0 0 128 128"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="ghost-fabric" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".85"
              numOctaves="2"
              seed="8"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.15"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <linearGradient id="ghost-fur" x1="32" y1="18" x2="96" y2="116">
            <stop stopColor="#fff" />
            <stop offset=".58" stopColor="#f7f7f4" />
            <stop offset="1" stopColor="#e9e9e4" />
          </linearGradient>
          <radialGradient id="ghost-highlight" cx="0" cy="0" r="1" gradientTransform="translate(48 34) rotate(54) scale(56)">
            <stop stopColor="#fff" stopOpacity=".92" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse
          className="ghost-mascot__shadow"
          cx="64"
          cy="119"
          rx="28"
          ry="5"
          fill="#24231f"
          fillOpacity=".14"
          filter="blur(3px)"
        />

        <g className="ghost-mascot__float" filter="url(#ghost-fabric)">
          <path
            d="M25 58C25 35 42 18 64 18c22 0 39 17 39 40v37l-10-7-10 12-11-12-12 12-10-12-11 12-14-18V58Z"
            fill="url(#ghost-fur)"
            stroke="#d8d8d2"
            strokeWidth="2"
          />
          <path
            d="M25 58C25 35 42 18 64 18c22 0 39 17 39 40v37l-10-7-10 12-11-12-12 12-10-12-11 12-14-18V58Z"
            fill="url(#ghost-highlight)"
          />

          <path d="M30 51l-7-5 9-2M35 40l-4-8 8 4M45 31l-1-8 7 5M92 37l6-7 1 9M98 48l8-4-4 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />

          <ellipse cx="48" cy="61" rx="9" ry="11" fill="#24231f" />
          <ellipse cx="80" cy="61" rx="9" ry="11" fill="#24231f" />
          <ellipse
            className="ghost-mascot__pupil"
            cx="48"
            cy="61"
            rx="3"
            ry="3.5"
            fill="#fff"
            style={{ transform: `translate(${pupil.x}px, ${pupil.y}px)` }}
          />
          <ellipse
            className="ghost-mascot__pupil"
            cx="80"
            cy="61"
            rx="3"
            ry="3.5"
            fill="#fff"
            style={{ transform: `translate(${pupil.x}px, ${pupil.y}px)` }}
          />

          <path d="M57 82c4 5 10 5 14 0" stroke="#24231f" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="64" cy="75" rx="4" ry="3" fill="#d7b6b0" opacity=".55" />
        </g>
      </svg>
    </div>
  );
}
