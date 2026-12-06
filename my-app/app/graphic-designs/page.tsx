"use client";

import { useRouter } from "next/navigation";
import OmbryGraphicRing from "@/components/portfolio/OmbryGraphicRing";

export default function GraphicDesignsPage() {
  const router = useRouter();
  return <OmbryGraphicRing onExitPortfolio={() => router.push("/")} />;
}
