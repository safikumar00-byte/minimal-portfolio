"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import "./GhostMascot.css";

type GhostMascotProps = {
  shape?: "ghost" | "round";
  size?: number;
  interactive?: boolean;
  state?: "idle";
  shading?: "fabric" | "smooth";
  hat?: "none";
  glasses?: "none";
  furLength?: number;
};

export default function GhostMascot({
  shape = "ghost",
  size = 128,
  interactive = true,
  state = "idle",
  shading = "fabric",
  hat = "none",
  glasses = "none",
  furLength = 5,
}: GhostMascotProps) {
  const mascotRef = useRef<HTMLDivElement>(null);
  const clampedFurLength = Math.max(0, Math.min(10, furLength));
  const textureOpacity =
    shading === "fabric" ? (clampedFurLength / 10) * 0.18 : 0;
  const displacement = shading === "fabric" ? clampedFurLength * 0.09 : 0;

  useEffect(() => {
    if (!interactive) return;

    const mascot = mascotRef.current;
    if (!mascot) return;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = mascot.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distance = Math.max(rect.width, 1);
      const x = Math.max(
        -2.2,
        Math.min(2.2, ((event.clientX - centerX) / distance) * 5),
      );
      const y = Math.max(
        -2.2,
        Math.min(2.2, ((event.clientY - centerY) / distance) * 5),
      );

      mascot.style.setProperty("--pupil-x", `${x}px`);
      mascot.style.setProperty("--pupil-y", `${y}px`);
    };

    const reset = () => {
      mascot.style.setProperty("--pupil-x", "0px");
      mascot.style.setProperty("--pupil-y", "0px");
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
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
      data-shape={shape}
      data-state={state}
      data-hat={hat}
      data-glasses={glasses}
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
          <linearGradient id="ghost-fur" x1="38" y1="17" x2="88" y2="107">
            <stop stopColor="#fdfdfd" />
            <stop offset=".58" stopColor="#f3f3f5" />
            <stop offset="1" stopColor="#e4e4e8" />
          </linearGradient>
          <radialGradient
            id="ghost-highlight"
            cx="0"
            cy="0"
            r="1"
            gradientTransform="translate(48 31) rotate(60) scale(67)"
          >
            <stop stopColor="#fff" stopOpacity=".72" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <filter id="ghost-fabric" x="-4%" y="-4%" width="108%" height="108%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".8"
              numOctaves="2"
              seed="8"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={displacement}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="ghost-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".9"
              numOctaves="2"
              seed="12"
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="1 0 0 0 0.5  0 1 0 0 0.5  0 0 1 0 0.5  0 0 0 0.14 0"
            />
          </filter>
          <clipPath id="ghost-body">
            <path d="M24 96V57a40 40 0 0 1 80 0v39c0 4-4 6-7.5 4l-5.8-3.8c-2.2-1.4-5.1-1.1-7 .8l-3.4 3.4c-2.7 2.7-7.1 2.5-9.6-.3L68 96c-2.1-2.4-5.9-2.4-8 0l-2.7 3.1c-2.5 2.8-6.9 3-9.6.3l-3.4-3.4c-1.9-1.9-4.8-2.2-7-.8L31.5 100C28 102 24 100 24 96Z" />
          </clipPath>
        </defs>

        <path
          className="ghost-mascot__body"
          d="M24 96V57a40 40 0 0 1 80 0v39c0 4-4 6-7.5 4l-5.8-3.8c-2.2-1.4-5.1-1.1-7 .8l-3.4 3.4c-2.7 2.7-7.1 2.5-9.6-.3L68 96c-2.1-2.4-5.9-2.4-8 0l-2.7 3.1c-2.5 2.8-6.9 3-9.6.3l-3.4-3.4c-1.9-1.9-4.8-2.2-7-.8L31.5 100C28 102 24 100 24 96Z"
          fill="url(#ghost-fur)"
          stroke="#d8d8dd"
          strokeWidth="1.2"
          filter="url(#ghost-fabric)"
        />
        <path
          d="M24 96V57a40 40 0 0 1 80 0v39c0 4-4 6-7.5 4l-5.8-3.8c-2.2-1.4-5.1-1.1-7 .8l-3.4 3.4c-2.7 2.7-7.1 2.5-9.6-.3L68 96c-2.1-2.4-5.9-2.4-8 0l-2.7 3.1c-2.5 2.8-6.9 3-9.6.3l-3.4-3.4c-1.9-1.9-4.8-2.2-7-.8L31.5 100C28 102 24 100 24 96Z"
          fill="url(#ghost-highlight)"
        />
        {textureOpacity > 0 && (
          <rect
            width="128"
            height="128"
            fill="#a5a5ad"
            opacity={textureOpacity}
            filter="url(#ghost-grain)"
            clipPath="url(#ghost-body)"
          />
        )}

        <g className="ghost-mascot__eyes">
          <ellipse cx="51" cy="55" rx="7.5" ry="9.5" fill="#17171d" />
          <ellipse cx="77" cy="55" rx="7.5" ry="9.5" fill="#17171d" />
          <g className="ghost-mascot__pupils">
            <ellipse cx="51" cy="55" rx="4.3" ry="6.3" fill="#08080c" />
            <ellipse cx="77" cy="55" rx="4.3" ry="6.3" fill="#08080c" />
            <circle cx="49.5" cy="52.5" r="3" fill="#fff" />
            <circle cx="75.5" cy="52.5" r="3" fill="#fff" />
          </g>
        </g>
      </svg>
    </div>
  );
}
