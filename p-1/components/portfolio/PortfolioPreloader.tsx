"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { SparklesIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import "./PortfolioPreloader.css";

const LOADING_STEPS = [
  "Preparing the portfolio",
  "Loading selected work",
  "Loading gallery assets",
  "Finalizing the experience",
] as const;

const CRITICAL_ASSETS = [
  "/projects/cvm-hrm/screen-01.jpg",
  "/projects/turbopaisa/screen-01.jpg",
  "/projects/credbuddha/screen-01.jpg",
  "/brand-gallery/urban-sprouts/urban-sprouts-identity-master-suite-spread-preview-01.png",
  "/brand-gallery/lunex/lunex-mockup-apparel-price-hangtag-01.jpg",
  "/brand-gallery/moon-safe/moon-safe-mockup-trade-exhibition-booth-display-01.jpg",
  "/graphic_designs/quantHexa/webp/quantHexa_1.webp",
  "/graphic_designs/ani_visa_services/webp/ani_1.webp",
] as const;

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = src;
  });
}

export default function PortfolioPreloader({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [activeStep, setActiveStep] = useState(0);
  const [settled, setSettled] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const completeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const timer = window.setInterval(() => {
      setElapsed((performance.now() - start) / 1000);
    }, 100);

    let cancelled = false;

    const run = async () => {
      setActiveStep(0);
      await Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        new Promise<void>((resolve) => {
          if (document.readyState === "complete") resolve();
          else window.addEventListener("load", () => resolve(), { once: true });
        }),
      ]);
      if (cancelled) return;

      setActiveStep(1);
      await Promise.all(CRITICAL_ASSETS.slice(0, 3).map(preloadImage));
      if (cancelled) return;

      setActiveStep(2);
      await Promise.all(CRITICAL_ASSETS.slice(3).map(preloadImage));
      if (cancelled) return;

      setActiveStep(3);
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      if (cancelled) return;

      setSettled(true);
      completeTimerRef.current = window.setTimeout(onComplete, 520);
    };

    void run();

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (completeTimerRef.current !== null) {
        window.clearTimeout(completeTimerRef.current);
      }
    };
  }, [onComplete]);

  return (
    <div
      className={`portfolio-preloader${settled ? " is-settled" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="portfolio-preloader__mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="portfolio-preloader__trace">
        <div className="portfolio-preloader__head">
          <HugeiconsIcon
            icon={settled ? Tick02Icon : SparklesIcon}
            size={18}
            strokeWidth={2}
          />
          <span>{settled ? "Portfolio ready" : "Loading portfolio"}</span>
          <time>{elapsed.toFixed(1)}s</time>
        </div>

        <ol>
          {LOADING_STEPS.map((step, index) => {
            const complete = settled || index < activeStep;
            const current = !settled && index === activeStep;
            return (
              <li
                key={step}
                className={complete ? "is-complete" : current ? "is-current" : ""}
              >
                <span className="portfolio-preloader__tick" aria-hidden="true">
                  {complete ? (
                    <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.5} />
                  ) : (
                    <i />
                  )}
                </span>
                <span>{step}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
