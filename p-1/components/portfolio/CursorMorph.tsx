"use client";

import { useEffect, useRef, useState } from "react";
import "./CursorMorph.css";

export default function CursorMorph() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let x = -100;
    let y = -100;
    let currentX = -100;
    let currentY = -100;

    const render = () => {
      currentX += (x - currentX) * 0.18;
      currentY += (y - currentY) * 0.18;
      if (cursorRef.current) {
        cursorRef.current.style.transform =
          `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      frame = window.requestAnimationFrame(render);
    };

    const handlePointerMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      setVisible(true);
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor]",
      );
      setLabel(target?.dataset.cursor ?? "");
    };

    const handlePointerLeave = () => setVisible(false);
    window.addEventListener("pointermove", handlePointerMove);
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "mouseleave",
        handlePointerLeave,
      );
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className={`cursor-morph${visible ? " is-visible" : ""}${label ? " is-morphed" : ""}`}
      aria-hidden="true"
    >
      <span>{label}</span>
    </div>
  );
}
