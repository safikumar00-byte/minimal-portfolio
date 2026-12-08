"use client";

import { useCallback, useState } from "react";
import PortfolioHome from "@/components/portfolio/PortfolioHome";
import PortfolioPreloader from "@/components/portfolio/PortfolioPreloader";
import CursorMorph from "@/components/portfolio/CursorMorph";

export default function HomePage() {
  const [ready, setReady] = useState(false);
  const handleComplete = useCallback(() => setReady(true), []);

  return (
    <>
      <CursorMorph />
      {!ready && <PortfolioPreloader onComplete={handleComplete} />}
      <div
        aria-hidden={!ready}
        className={ready ? "portfolio-page is-ready" : "portfolio-page"}
      >
        <PortfolioHome />
      </div>
    </>
  );
}
