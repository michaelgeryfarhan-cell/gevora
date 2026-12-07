"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Building2, Code2, PanelsTopLeft, Check } from "lucide-react";
import type { PublicContent } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

const serviceIcons = [PanelsTopLeft, Building2, Code2];

export function Services({ content }: { content: PublicContent["services"] }) {
  const { locale } = useExperience();
  if (!content.items.length) return null;

  return (
    <section className="services-section section-container" id="services">
      <SectionHeading
        eyebrow={content.eyebrow[locale]}
        title={content.title[locale]}
        description={content.description[locale]}
      />

      <div className="services-grid">
        {content.items.map((service, index) => {
          const Icon = serviceIcons[index % serviceIcons.length];
          return (
            <motion.article
              className="service-card"
              key={`${service.slug}-${index}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.58, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -7, transition: { duration: 0.22 } }}
            >
              <div className="service-card-top">
                <span className="service-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="service-icon"><Icon size={21} strokeWidth={1.8} /></span>
              </div>
              <span className="service-tag">{service.audience[locale]}</span>
              <h3>{service.title[locale]}</h3>
              <p>{service.description[locale]}</p>
              <ul>
                {service.points[locale].map((point, pointIndex) => (
                  <li key={`${point}-${pointIndex}`}><Check size={14} aria-hidden="true" />{point}</li>
                ))}
              </ul>
              <Link href={`/chat?package=${encodeURIComponent(service.slug)}`} className="service-card-link">
                {content.cardCta[locale]}
              </Link>
            </motion.article>
          );
        })}
      </div>
      <p className="services-footnote">{content.footnote[locale]}</p>
    </section>
  );
}
