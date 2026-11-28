"use client";

import { motion } from "motion/react";
import { Code2, Database, Layers3, Sparkles } from "lucide-react";
import type { Skill } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

const icons = [Code2, Sparkles, Layers3, Database];

export function Skills({ skills }: { skills: Skill[] }) {
  const { t } = useExperience();
  return (
    <section className="skills-section section-container" id="skills">
      <SectionHeading eyebrow={t("skillsEyebrow")} title={t("skillsTitle")} description={t("skillsDescription")} />
      <div className="skills-grid">
        {skills.map((skill, index) => {
          const Icon = icons[index % icons.length];
          const level = skill.proficiency > 90 ? t("advanced") : skill.proficiency > 80 ? t("pro") : t("growing");
          return (
            <motion.article
              className="skill-card"
              key={skill.id}
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: .18 }}
              transition={{ delay: (index % 4) * .075, type: "spring", stiffness: 150, damping: 19 }}
              whileHover={{ y: -8, rotateX: 3, rotateY: index % 2 === 0 ? -3 : 3, scale: 1.018 }}
              whileTap={{ scale: 0.985 }}
              style={{ transformPerspective: 900, transformStyle: "preserve-3d" }}
            >
              <div className="skill-card-top">
                <motion.span className="skill-icon" style={{ color: skill.color, background: `${skill.color}18`, borderColor: `${skill.color}30` }} whileHover={{ rotate: -8, scale: 1.1 }} transition={{ type: "spring", stiffness: 360, damping: 16 }}><Icon size={19} /></motion.span>
                <span className="skill-category">{skill.category}</span>
              </div>
              <div className="skill-name-row"><h3>{skill.name}</h3><strong>{skill.proficiency}%</strong></div>
              <div className="skill-track"><motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.05, delay: (index % 4) * 0.09, ease: [0.16, 1, 0.3, 1] }} style={{ width: `${skill.proficiency}%`, transformOrigin: "left center", background: `linear-gradient(90deg, ${skill.color}, #ffad18)` }} /></div>
              <div className="skill-card-foot"><span>{t("level")}</span><span>{level}</span></div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
