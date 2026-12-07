"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import "./GhostMascot.css";

export default function GhostMascot({
  size = 128,
  interactive = true,
}: {
  size?: number;
  interactive?: boolean;
}) {
  const mascotRef = useRef<HTMLDivElement>(null);
  const [pupils, setPupils] = useState({ x: 0, y: 0 });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = mascotRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
    const y = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
    setPupils({
      x: Math.max(-1.5, Math.min(1.5, x * 3)),
      y: Math.max(-1.5, Math.min(1.5, y * 3)),
    });
  };

  return (
    <div
      ref={mascotRef}
      className="ghost-mascot"
      style={{ "--ghost-size": `${size}px` } as CSSProperties}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPupils({ x: 0, y: 0 })}
      aria-label="Ghost mascot"
      role="img"
    >
      <span className="ghost-mascot__shadow" aria-hidden="true" />
      <span className="ghost-mascot__body" aria-hidden="true">
        <span className="ghost-mascot__eye ghost-mascot__eye--left">
          <span
            className="ghost-mascot__pupil"
            style={{ transform: `translate(${pupils.x}px, ${pupils.y}px)` }}
          />
        </span>
        <span className="ghost-mascot__eye ghost-mascot__eye--right">
          <span
            className="ghost-mascot__pupil"
            style={{ transform: `translate(${pupils.x}px, ${pupils.y}px)` }}
          />
        </span>
        <span className="ghost-mascot__mouth" />
      </span>
    </div>
  );
}
