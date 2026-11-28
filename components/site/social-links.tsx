import Link from "next/link";
import { Github, Instagram, Linkedin, Youtube } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export function SocialLinks({ settings, className = "" }: { settings: SiteSettings; className?: string }) {
  const links = [
    { href: settings.instagram_url, label: "Instagram", Icon: Instagram, className: "social-instagram" },
    { href: "https://www.tiktok.com/", label: "TikTok", Icon: null, className: "social-tiktok" },
    { href: settings.github_url, label: "GitHub", Icon: Github, className: "social-github" },
    { href: settings.youtube_url, label: "YouTube", Icon: Youtube, className: "social-youtube" },
    { href: settings.linkedin_url, label: "LinkedIn", Icon: Linkedin, className: "social-linkedin" },
  ].filter((link) => link.href);

  return (
    <div className={`social-links ${className}`}>
      {links.map(({ href, label, Icon, className: colorClass }) => (
        <Link key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className={`social-icon ${colorClass}`}>
          {Icon ? <Icon size={17} strokeWidth={2.1} /> : <span className="tiktok-glyph">♪</span>}
        </Link>
      ))}
    </div>
  );
}
