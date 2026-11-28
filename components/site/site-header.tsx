"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useExperience } from "./experience-provider";

const links = [
  { href: "/#home", key: "home" },
  { href: "/#about", key: "about" },
  { href: "/#skills", key: "skills" },
  { href: "/#projects", key: "projects" },
  { href: "/#services", key: "services" },
  { href: "/#contact", key: "contact" },
];

export function SiteHeader({ siteName }: { siteName: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { locale, setLocale, theme, toggleTheme, t } = useExperience();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 18);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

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

  return (
    <header className={`site-header-wrap${scrolled ? " is-scrolled" : ""}${open ? " menu-open" : ""}`}>
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/#home" className="brand-mark" onClick={closeMenu}>{siteName}</Link>
        <div className="desktop-nav-links">
          {links.map((link) => <Link href={link.href} key={link.href}>{t(link.key)}</Link>)}
        </div>
        <div className="nav-actions">
          <div className="desktop-experience-controls">{controls}</div>
          <Link className="nav-hire" href="/chat">{t("startProject")} <span>↗</span></Link>
          <button className="mobile-menu-button" type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-site-menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {open ? (
        <div className="mobile-nav-panel" id="mobile-site-menu">
          {links.map((link) => <Link href={link.href} key={link.href} onClick={closeMenu}>{t(link.key)}</Link>)}
          <div className="mobile-experience-controls">{controls}</div>
          <Link href="/chat" className="mobile-nav-cta" onClick={closeMenu}>{t("startProject")} <span>↗</span></Link>
        </div>
      ) : null}
    </header>
  );
}
