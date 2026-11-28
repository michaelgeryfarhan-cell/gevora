"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import type { PricePackage } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

export function Pricing({ packages }: { packages: PricePackage[] }) {
  const { locale, t } = useExperience();
  return (
    <section className="pricing-section section-container" id="pricing">
      <SectionHeading eyebrow={t("pricingEyebrow")} title={t("pricingTitle")} description={t("pricingDescription")} />
      <div className="pricing-grid">
        {packages.map((item, index) => {
          const title = locale === "en" ? item.title_en || item.title : item.title;
          const subtitle = locale === "en" ? item.subtitle_en || item.subtitle : item.subtitle;
          const features = locale === "en" ? item.features_en?.length ? item.features_en : item.features : item.features;
          const custom = item.price_label.toLowerCase().includes("konsultasi") || item.price_label.toLowerCase().includes("custom");
          const priceLabel = locale === "en" ? item.price_label.replace(/^Mulai /, "From ").replace(/Rp\s?([\d.]+)/, (_match, amount: string) => `IDR ${amount.replace(/\./g, ",")}`) : item.price_label;
          const billingNote = locale === "en" ? item.billing_note.replace("Sekali bayar", "One-time payment").replace("scope standar", "standard scope").replace("Harga awal", "Starting price").replace("sesuai fitur", "based on features").replace("halaman", "pages").replace("Penawaran setelah discovery", "Quote after discovery") : item.billing_note;
          return (
            <motion.article
              className={`pricing-card ${item.featured ? "is-featured" : ""}`}
              key={item.id}
              initial={{ opacity: 0, y: 30, scale: 0.975 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: .16 }}
              transition={{ delay: index * .085, type: "spring", stiffness: 140, damping: 18 }}
              whileHover={{ y: -9, scale: 1.018 }}
              whileTap={{ scale: 0.99 }}
            >
              {item.featured ? <div className="pricing-popular"><Sparkles size={12} /> {t("popular")}</div> : null}
              <div className="pricing-card-head"><span className="pricing-index">0{index + 1}</span><h3>{title}</h3><p>{subtitle}</p></div>
              <div className="pricing-price"><strong>{custom ? (locale === "en" ? "Let's talk" : "Diskusi") : priceLabel}</strong><span>{billingNote}</span></div>
              <div className="pricing-feature-label">{t("included")}</div>
              <ul>{features.map((feature) => <motion.li key={feature} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * .06 + .14, duration: .35 }}><Check size={15} /> <span>{feature}</span></motion.li>)}</ul>
              <Link className={item.featured ? "button-primary pricing-cta" : "button-outline pricing-cta"} href={`/chat?package=${encodeURIComponent(item.slug)}`}>
                {locale === "en" ? t("choosePackage") : item.cta_label || t("choosePackage")} <ArrowUpRight size={15} />
              </Link>
            </motion.article>
          );
        })}
      </div>
      <p className="pricing-note">{t("notePrice")}</p>
    </section>
  );
}
