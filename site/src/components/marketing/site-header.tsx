"use client";

import Link from "next/link";
import { useRef } from "react";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

const navigation = [
  { href: "/#ydelser", label: "Kompetencer" },
  { href: "/#projekter", label: "Projekter" },
  { href: "/#samarbejde", label: "Sådan arbejder jeg" },
  { href: "/#om", label: "Om" },
];

const homeNavigation = [
  { href: "#projekter", label: "Projekter" },
  { href: "#ydelser", label: "Kompetencer" },
  { href: "#demo", label: "3D-demo" },
  { href: "#samarbejde", label: "Samarbejde" },
  { href: "#om", label: "Om mig" },
];

export function SiteHeader({ className, home = false }: { className?: string; home?: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const links = home ? homeNavigation : navigation;
  const NavLink = home ? "a" : Link;

  return (
    <header className={cn("site-header", className)}>
      <div className="editorial-shell site-header-inner">
        <NavLink className="site-wordmark" href={home ? "#start" : "/"}>{home ? <><b>MAGS</b> Solutions</> : siteConfig.companyName}</NavLink>
        <nav aria-label="Primær" className="desktop-nav">
          {links.map(({ href, label }) => <NavLink key={href} href={href}>{label}</NavLink>)}
        </nav>
        <div className="header-actions">
          <details className="mobile-nav" ref={menu} onKeyDown={(event) => {
            if (event.key === "Escape" && menu.current?.open) {
              menu.current.open = false;
              menu.current.querySelector("summary")?.focus();
            }
          }}>
            <summary>Menu</summary>
            <nav aria-label="Primær">
              {[...links, { href: "/virksomhed", label: "Virksomhedsoplysninger" }].map(({ href, label }) => (
                <NavLink key={href} href={href} onClick={() => { if (menu.current) menu.current.open = false; }}>
                  {label}
                </NavLink>
              ))}
            </nav>
          </details>
          {home ? <a className="primary-action header-book" href="#kontakt">Kontakt mig <Icon name="diagonal" /></a> :
          <Link className="primary-action header-book" href={siteConfig.bookingUrl}>
            <span className="header-book-full">Book et gratis intromøde</span>
            <span className="header-book-short">Book møde</span>
          </Link>}
        </div>
      </div>
    </header>
  );
}
