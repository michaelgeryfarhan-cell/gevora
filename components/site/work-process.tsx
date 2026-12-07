"use client";

import { motion } from "motion/react";
import type { PublicContent } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

export function WorkProcess({ content }: { content: PublicContent["process"] }) {
  const { locale } = useExperience();
  if (!content.steps.length) return null;

  return (
    <section className="process-section section-container" id="process">
      <SectionHeading
        eyebrow={content.eyebrow[locale]}
        title={content.title[locale]}
        description={content.description[locale]}
      />
      <ol className="process-grid">
        {content.steps.map((step, index) => (
          <motion.li
            className="process-card"
            key={`${step.title.id}-${index}`}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: .2 }}
            transition={{ delay: index * .05, duration: .4, ease: "easeOut" }}
          >
            <span className="process-number">{String(index + 1).padStart(2, "0")}</span>
            <h3>{step.title[locale]}</h3>
            <p>{step.description[locale]}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
