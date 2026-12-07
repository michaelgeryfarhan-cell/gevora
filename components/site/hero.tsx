"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowDown, Check, Eye } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useExperience } from "./experience-provider";

export function Hero({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useExperience();
  const content = settings.public_content.hero;
  const description = locale === "en"
    ? settings.hero_description_en || settings.hero_description
    : settings.hero_description;
  const proofPoints = content.proofPoints[locale];

  return (
    <section className="hero-section section-container" id="home">
      <div className="hero-copy">
        <p className="hero-kicker" data-gsap-hero>
          <span className="kicker-dot" />
          {content.eyebrow[locale]}
        </p>
        <p className="hero-person-line" data-gsap-hero>{settings.hero_greeting || (locale === "en" ? "Hi, I'm" : "Halo, saya")} {settings.owner_name}</p>
        <h1 data-gsap-hero>
          <span className="hero-greeting">{content.headlineLead[locale]}</span>
          <span className="hero-name">{content.headlineAccent[locale]}</span>
          <span className="hero-title-ending">{content.headlineEnding[locale]}</span>
        </h1>
        <h2 data-gsap-hero>{settings.job_title}</h2>
        <p className="hero-description" data-gsap-hero>{description}</p>
        <div className="hero-actions" data-gsap-hero>
          <motion.div whileHover={{ y: -4, scale: 1.025 }} whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 360, damping: 22 }}>
            <Link href="/chat" className="button-primary">{content.primaryCta[locale]}</Link>
          </motion.div>
          <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 360, damping: 22 }}>
            <Link href="/#projects" className="button-outline"><Eye size={16} /> {content.secondaryCta[locale]}</Link>
          </motion.div>
        </div>
        {proofPoints.length ? (
          <div className="hero-proof-row" data-gsap-hero>
            {proofPoints.map((point, index) => <span key={`${point}-${index}`}><Check size={13} aria-hidden="true" /> {point}</span>)}
          </div>
        ) : null}
        <div className="hero-scroll-note" data-gsap-hero><span className="scroll-line" /> {t("scroll")} <ArrowDown size={13} /></div>
      </div>

      <motion.div
        className="hero-visual"
        initial={{ opacity: 0, y: 26, scale: 0.965 }}
        animate={{ opacity: 1, y: [0, -9, 0], scale: 1 }}
        transition={{ opacity: { delay: 0.42, duration: 0.85 }, scale: { delay: 0.42, duration: 0.9, ease: [0.22, 1, 0.36, 1] }, y: { delay: 1.15, duration: 7.5, ease: "easeInOut", repeat: Infinity } }}
      >
        <motion.span className="floating-tag tag-hi" initial={{ opacity: 0, scale: 0.65, rotate: -18 }} animate={{ opacity: 1, scale: 1, rotate: -9, y: [0, -8, 0] }} transition={{ opacity: { delay: 0.8, duration: 0.5 }, scale: { delay: 0.8, type: "spring", stiffness: 240 }, y: { delay: 1.2, duration: 4.8, repeat: Infinity, ease: "easeInOut" } }}>UI</motion.span>
        <motion.span className="floating-tag tag-js" initial={{ opacity: 0, scale: 0.7, rotate: 12 }} animate={{ opacity: 1, scale: 1, rotate: 0, y: [0, 9, 0] }} transition={{ opacity: { delay: 1.05, duration: 0.5 }, scale: { delay: 1.05, type: "spring", stiffness: 240 }, y: { delay: 1.45, duration: 5.6, repeat: Infinity, ease: "easeInOut" } }}>WEB</motion.span>
        <Image src={settings.profile_image_url || "/images/profile.png"} alt={`${settings.owner_name} — web developer`} width={760} height={970} priority className="hero-character" unoptimized />
        <div className="hero-visual-caption"><span className="caption-pulse" /> {locale === "en" ? "DESIGN · BUILD · REFINE" : "RANCANG · BANGUN · SEMPURNAKAN"}</div>
      </motion.div>
    </section>
  );
}
