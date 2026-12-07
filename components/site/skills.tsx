"use client";

import { motion } from "motion/react";
import {
  Atom,
  Braces,
  Code2,
  Database,
  Layers3,
  Palette,
  Server,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { PublicContent, Skill } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";
import { getSkillIconComponent } from "@/components/shared/skill-icon";

type SkillVisual = {
  Icon: LucideIcon;
  color: string;
};

// Choose a recognizable icon from the skill name first, then its CMS category.
// Admin > Skills remains the single source of truth for the displayed technology list.
function getSkillVisual(skill: Skill): SkillVisual {
  const name = skill.name.toLowerCase().replace(/\s+/g, " ").trim();
  const category = skill.category.toLowerCase();
  const value = `${name} ${category}`;

  if (/\b(react)\b/.test(name)) return { Icon: Atom, color: "#61dafb" };
  if (/\b(javascript|typescript|ecmascript)\b/.test(name)) return { Icon: Braces, color: "#f0d34f" };
  if (/\b(html|css|markup)\b/.test(name)) return { Icon: Code2, color: "#e87935" };
  if (/\b(tailwind|figma|design|ui\/ux|palette)\b/.test(value)) return { Icon: Palette, color: "#38bdf8" };
  if (/\b(next(?:\.js)?|frontend|front-end|framework|vue|angular)\b/.test(value)) return { Icon: Layers3, color: "#a6b5d0" };
  if (/\b(node(?:\.js)?|backend|back-end|api|server|php|python|laravel)\b/.test(value)) return { Icon: Server, color: "#79b96b" };
  if (/\b(database|mysql|postgres(?:ql)?|mongodb|redis|sql|firebase)\b/.test(value)) return { Icon: Database, color: "#41b883" };
  if (/\b(animation|motion|framer|gsap|creative)\b/.test(value)) return { Icon: Sparkles, color: "#b98bff" };

  if (/database|db/.test(category)) return { Icon: Database, color: "#41b883" };
  if (/backend|server/.test(category)) return { Icon: Server, color: "#79b96b" };
  if (/frontend|front-end|framework/.test(category)) return { Icon: Layers3, color: "#61dafb" };
  if (/design|animation|creative/.test(category)) return { Icon: Sparkles, color: "#b98bff" };
  return { Icon: Code2, color: "#ff9a37" };
}

export function Skills({
  skills,
  content,
}: {
  skills: Skill[];
  content: PublicContent["skills"];
}) {
  const { locale } = useExperience();
  const visibleSkills = skills.filter((skill) => skill.name.trim());

  return (
    <section className="skills-section section-container" id="skills">
      <SectionHeading
        eyebrow={content.eyebrow[locale]}
        title={content.title[locale]}
        description={content.description[locale]}
      />

      {visibleSkills.length > 0 ? (
        <ul className="skills-grid technology-skills-grid">
          {visibleSkills.map((skill, index) => {
            const automaticVisual = getSkillVisual(skill);
            const Icon = getSkillIconComponent(skill.icon_key) ?? automaticVisual.Icon;
            const { color } = automaticVisual;

            return (
              <motion.li
                className="skill-card technology-skill-card"
                key={skill.id}
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  delay: (index % 4) * 0.06,
                  type: "spring",
                  stiffness: 145,
                  damping: 19,
                }}
                whileHover={{ y: -6, scale: 1.015 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="technology-skill-icon-wrap">
                  <span
                    className="technology-skill-icon"
                    aria-hidden="true"
                    style={{ color, backgroundColor: `${color}18`, borderColor: `${color}45` }}
                  >
                    <Icon size={22} strokeWidth={1.8} />
                  </span>
                  <span className="skill-category">{skill.category}</span>
                </div>
                <h3 className="technology-skill-name">{skill.name}</h3>
              </motion.li>
            );
          })}
        </ul>
      ) : (
        <p className="skills-empty">
          {locale === "en"
            ? "The technology list is being updated."
            : "Daftar teknologi sedang diperbarui."}
        </p>
      )}
    </section>
  );
}
