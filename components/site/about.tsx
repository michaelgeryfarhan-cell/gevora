"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ClipboardList, MessagesSquare, Rocket } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

export function About({ settings }: { settings: SiteSettings }) {
  const { locale } = useExperience();
  const description = locale === "en"
    ? settings.about_description_en || settings.about_description
    : settings.about_description;

  const content = settings.public_content.about;
  const principles = content.principles;
  const principleIcons = [ClipboardList, Rocket, MessagesSquare];

  return (
    <section className="about-section section-container" id="about">
      <motion.div className="about-art" initial={{ opacity: 0, x: -28 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .75 }}>
        <div className="about-art-shape" />
        <div className="about-art-ring" />
        <motion.div className="about-portrait-float" animate={{ y: [0, -7, 0] }} transition={{ duration: 7.2, repeat: Infinity, ease: "easeInOut" }}>
          <Image src={settings.about_image_url || settings.profile_image_url || "/images/profile.png"} alt={`${settings.owner_name} — profile`} width={630} height={800} className="about-character" unoptimized />
        </motion.div>
        <motion.span className="about-float about-float-b" animate={{ y: [0, 6, 0] }} transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut" }}>
          {locale === "en" ? <>THOUGHTFUL<br />WEB BUILDS</> : <>WEB DENGAN<br />TUJUAN</>}
        </motion.span>
      </motion.div>

      <motion.div className="about-content" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .7 }}>
        <SectionHeading
          eyebrow={content.eyebrow[locale]}
          title={locale === "en"
            ? settings.about_title_en || "A clear process, from the first conversation."
            : settings.about_title || "Kerja bareng yang jelas sejak percakapan pertama."}
        />
        <p className="section-body">{description}</p>
        <div className="about-principles">
          {principles.map((principle, index) => {
            const Icon = principleIcons[index % principleIcons.length];
            return (
              <motion.article
                className="about-principle"
                key={`${principle.title.id}-${index}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .35 }}
                transition={{ delay: index * .07, duration: .45 }}
              >
                <span className="about-principle-icon"><Icon size={17} /></span>
                <div><h3>{principle.title[locale]}</h3><p>{principle.description[locale]}</p></div>
              </motion.article>
            );
          })}
        </div>
        <a className="about-contact-link" href="/chat">
          {content.contactLink[locale]}
        </a>
      </motion.div>
    </section>
  );
}
