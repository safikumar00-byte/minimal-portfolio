"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TransitionLink from "@/components/transition-link";
import PillNav, { type PillNavItem } from "@/components/ui/PillNav";

const HEADER_ITEMS: PillNavItem[] = [
  { label: "Home", href: "/" },
  { label: "Graphic Designs", href: "/graphic-designs" },
  { label: "About", href: "/about" },
  {
    label: "Résumé",
    href: "/Sunil_Kumar_Reddy.pdf",
    download: true,
    icon: <span aria-hidden="true">↗</span>,
  },
];

function HeaderLogo() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8.5 14.5C9.2 15.3 10.4 15.75 11.75 15.75C13.45 15.75 14.75 14.85 14.75 13.55C14.75 12.2 13.55 11.65 11.85 11.3C10.15 10.95 9 10.45 9 9.2C9 8.05 10.1 7.25 11.65 7.25C12.85 7.25 13.9 7.65 14.5 8.35"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [localTime, setLocalTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setLocalTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      );
    };

    updateTime();
    const interval = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <header className="site-header">
      {/* <TransitionLink className="wordmark" href="/">
        Sunil Kumar Reddy
      </TransitionLink> */}
      <div className="site-header-nav">
        <PillNav
          logo={<HeaderLogo />}
          logoAlt="Sunil Kumar Reddy home"
          logoHref="/"
          items={HEADER_ITEMS}
          activeHref={pathname}
          linkComponent={TransitionLink}
          theme="light"
          layout="split"
          size="sm"
          surface="glass"
          itemStyle="pill"
          hoverEffect="fill"
          indicator="dot"
          collapse="auto"
          ariaLabel="Main navigation"
        />
      </div>
    </header>
  );
}
