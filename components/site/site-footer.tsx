"use client";

import Link from "next/link";
import { ArrowUp, Github, Instagram, Linkedin, Youtube } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useExperience } from "./experience-provider";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useExperience();
  return (
    <footer className="site-footer">
      <div className="footer-inner section-container">
        <div><Link href="/#home" className="footer-brand">{settings.site_name}</Link><p>{settings.footer_text}</p></div>
        <div className="footer-social-group">
          <span>{locale === "en" ? "FIND ME AROUND THE WEB" : "TEMUKAN SAYA DI SOSIAL MEDIA"}</span>
          <div className="footer-socials">
            {settings.instagram_url ? <Link href={settings.instagram_url} aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram size={16} /></Link> : null}
            {settings.github_url ? <Link href={settings.github_url} aria-label="GitHub" target="_blank" rel="noreferrer"><Github size={16} /></Link> : null}
            {settings.linkedin_url ? <Link href={settings.linkedin_url} aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin size={16} /></Link> : null}
            {settings.youtube_url ? <Link href={settings.youtube_url} aria-label="YouTube" target="_blank" rel="noreferrer"><Youtube size={16} /></Link> : null}
            <Link href="/#home" aria-label="Back to top" className="back-to-top"><ArrowUp size={16} /></Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} {settings.owner_name}. {t("footerRights")}</span><span>{t("crafted")} <b>✦</b></span></div>
    </footer>
  );
}
