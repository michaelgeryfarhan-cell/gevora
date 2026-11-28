"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { gsap } from "gsap";
import { Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

function AnimatedStat({ value, label }: { value: string; label: string }) {
  const numberRef = useRef<HTMLElementTagNameMap["strong"]>(null);

  useEffect(() => {
    const element = numberRef.current;
    if (!element) return;

    const match = value.trim().match(/^([\d,.]+)(.*)$/);
    if (!match) {
      element.textContent = value;
      return;
    }

    const target = Number(match[1].replace(/,/g, ""));
    const suffix = match[2] || "";
    if (!Number.isFinite(target)) {
      element.textContent = value;
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      element.textContent = value;
      return;
    }

    let tween: gsap.core.Tween | undefined;
    const counter = { current: 0 };
    element.textContent = `0${suffix}`;

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      tween = gsap.to(counter, {
        current: target,
        duration: 1.55,
        ease: "power2.out",
        onUpdate: () => {
          if (element.isConnected) element.textContent = `${Math.round(counter.current)}${suffix}`;
        },
        onComplete: () => {
          if (element.isConnected) element.textContent = value;
        },
      });
    }, { threshold: 0.55 });

    observer.observe(element);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [value]);

  return (
    <div className="stat-item">
      <strong ref={numberRef}>{value.match(/^[\d,.]+/) ? `0${value.replace(/^[\d,.]+/, "")}` : value}</strong>
      <span>{label}</span>
    </div>
  );
}

export function About({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useExperience();
  const stats = [
    { value: settings.education_stat, label: t("education") },
    { value: settings.experience_stat, label: t("experience") },
    { value: settings.projects_stat, label: t("completed") },
  ];
  const description = locale === "en" ? settings.about_description_en || settings.about_description : settings.about_description;
  return (
    <section className="about-section section-container" id="about">
      <motion.div className="about-art" initial={{ opacity: 0, x: -28 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .75 }}>
        <div className="about-art-shape" />
        <div className="about-art-ring" />
        <motion.span className="about-float about-float-a" animate={{ y: [0, -8, 0], rotate: [0, 9, 0] }} transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}><Sparkles size={20} /></motion.span>
        <motion.span className="about-float about-float-b" animate={{ y: [0, 6, 0] }} transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut" }}>CREATIVE<br />MINDSET</motion.span>
        <motion.div className="about-portrait-float" animate={{ y: [0, -7, 0] }} transition={{ duration: 7.2, repeat: Infinity, ease: "easeInOut" }}>
          <Image src={settings.about_image_url || settings.profile_image_url || "/images/profile.png"} alt={`${settings.owner_name} at work`} width={630} height={800} className="about-character" unoptimized />
        </motion.div>
      </motion.div>
      <motion.div className="about-content" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .7 }}>
        <SectionHeading eyebrow={t("intro")} title={locale === "en" ? settings.about_title_en || settings.about_title : settings.about_title} />
        <p className="section-body">{description}</p>
        <div className="stats-row">
          {stats.map((stat, index) => <AnimatedStat key={`${index}-${stat.label}`} value={stat.value} label={stat.label} />)}
        </div>
      </motion.div>
    </section>
  );
}
