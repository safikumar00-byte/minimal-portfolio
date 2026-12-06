"use client";

import OmbryGraphicRing from "@/components/portfolio/OmbryGraphicRing";

export interface GraphicDesignsViewProps {
  onExit?: () => void;
}

export default function GraphicDesignsView({ onExit }: GraphicDesignsViewProps) {
  return <OmbryGraphicRing onExitPortfolio={onExit} />;
}
