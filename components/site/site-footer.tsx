"use client";

import Link from "next/link";
import { Github, Instagram, Linkedin, Youtube } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useExperience } from "./experience-provider";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useExperience();
  return (
    <footer className="site-footer">
      <div className="footer-inner section-container">
        <div>
          <Link href="/#home" className="footer-brand">{settings.site_name}</Link>
          <p>{settings.public_content.footer.text[locale] || settings.footer_text}</p>
        </div>
        <div className="footer-social-group">
          {(settings.instagram_url || settings.github_url || settings.linkedin_url || settings.youtube_url) ? (
            <>
              <span>{locale === "en" ? "SOCIAL PROFILES" : "PROFIL SOSIAL"}</span>
              <div className="footer-socials">
                {settings.instagram_url ? <Link href={settings.instagram_url} aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram size={16} /></Link> : null}
                {settings.github_url ? <Link href={settings.github_url} aria-label="GitHub" target="_blank" rel="noreferrer"><Github size={16} /></Link> : null}
                {settings.linkedin_url ? <Link href={settings.linkedin_url} aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin size={16} /></Link> : null}
                {settings.youtube_url ? <Link href={settings.youtube_url} aria-label="YouTube" target="_blank" rel="noreferrer"><Youtube size={16} /></Link> : null}
              </div>
            </>
          ) : null}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {settings.owner_name}. {t("footerRights")}</span>
      </div>
    </footer>
  );
}
