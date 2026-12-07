"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useExperience } from "./experience-provider";
import type { LocalizedCopy } from "@/lib/types";

const links = [
  { href: "/#home", key: "home" },
  { href: "/#projects", key: "projects" },
  { href: "/#services", key: "services" },
  { href: "/#process", key: "process" },
  { href: "/#about", key: "about" },
  { href: "/#contact", key: "contact" },
];

export function SiteHeader({ siteName, primaryCta }: { siteName: string; primaryCta: LocalizedCopy }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { locale, setLocale, theme, toggleTheme, t } = useExperience();

  useEffect(() => {
    let lastY = Math.max(window.scrollY, 0);
    let lastDirection = 0;
    let distanceInDirection = 0;

    const update = () => {
      const currentY = Math.max(window.scrollY, 0);
      const delta = currentY - lastY;

      if (Math.abs(delta) < 1) return;

      const direction = delta > 0 ? 1 : -1;
      if (direction !== lastDirection) {
        lastDirection = direction;
        distanceInDirection = 0;
      }
      distanceInDirection += Math.abs(delta);

      setScrolled(currentY > 18);

      if (open) {
        setHidden(false);
        distanceInDirection = 0;
      } else if (currentY <= 72) {
        setHidden(false);
        distanceInDirection = 0;
      } else if (distanceInDirection >= 10) {
        setHidden(direction === 1);
        distanceInDirection = 0;
      }

      lastY = currentY;
    };

    setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function toggleLocale() {
    setLocale(locale === "id" ? "en" : "id");
  }

  const controls = (
    <div className="site-experience-controls">
      <button
        type="button"
        className="experience-control language-control"
        onClick={toggleLocale}
        aria-label={locale === "id" ? "Switch language to English" : "Ganti bahasa ke Indonesia"}
        title={locale === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
      >
        <span>{locale.toUpperCase()}</span>
      </button>
      <button
        className="experience-control theme-control"
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? (locale === "id" ? "Aktifkan tema terang" : "Switch to light theme") : (locale === "id" ? "Aktifkan tema gelap" : "Switch to dark theme")}
        title={theme === "dark" ? "Light mode" : "Dark mode"}
      >
        {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
      </button>
    </div>
  );

  function closeMenu() {
    setOpen(false);
  }

  function toggleMenu() {
    setHidden(false);
    setOpen((value) => !value);
  }

  return (
    <header className={`site-header-wrap${scrolled ? " is-scrolled" : ""}${hidden && !open ? " is-hidden" : ""}${open ? " menu-open" : ""}`}>
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/#home" className="brand-mark" onClick={closeMenu}>{siteName}</Link>
        <div className="desktop-nav-links">
          {links.map((link) => <Link href={link.href} key={link.href}>{t(link.key)}</Link>)}
        </div>
        <div className="nav-actions">
          <div className="desktop-experience-controls">{controls}</div>
          <Link className="nav-hire" href="/chat">{primaryCta[locale]}</Link>
          <button className="mobile-menu-button" type="button" onClick={toggleMenu} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-site-menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {open ? (
        <div className="mobile-nav-panel" id="mobile-site-menu">
          {links.map((link) => <Link href={link.href} key={link.href} onClick={closeMenu}>{t(link.key)}</Link>)}
          <div className="mobile-experience-controls">{controls}</div>
          <Link href="/chat" className="mobile-nav-cta" onClick={closeMenu}>{primaryCta[locale]}</Link>
        </div>
      ) : null}
    </header>
  );
}
