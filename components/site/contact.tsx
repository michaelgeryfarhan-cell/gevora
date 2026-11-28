"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

export function Contact({ settings }: { settings: SiteSettings }) {
  const { t } = useExperience();
  const whatsapp = (settings.whatsapp_number || "").replace(/\D/g, "");
  const whatsappUrl = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent("Halo, saya ingin bertanya mengenai layanan pembuatan website.")}` : "/chat";
  return (
    <section className="contact-section section-container" id="contact">
      <SectionHeading eyebrow={t("contactEyebrow")} title={t("contactTitle")} description={t("contactDescription")} />
      <div className="contact-cta-layout">
        <motion.div className="contact-visual" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}>
          <div className="contact-glow" />
          <motion.div className="contact-message-bubble" animate={{ y: [0, -7, 0], rotate: [0, 1.2, 0] }} transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}><MessageCircle size={25} /><span>Let&apos;s talk!</span></motion.div>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6.6, repeat: Infinity, ease: "easeInOut" }}>
            <Image src={settings.contact_image_url || settings.profile_image_url || "/images/profile.png"} alt={`${settings.owner_name} contact illustration`} width={660} height={840} className="contact-character" unoptimized />
          </motion.div>
        </motion.div>
        <motion.div className="contact-cta-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .7 }}>
          <span className="contact-cta-icon"><MessageCircle size={23} /></span>
          <span className="contact-cta-overline">WHATSAPP CONSULTATION</span>
          <h3>{t("contactTitle")}</h3>
          <p>{t("waHint")}</p>
          <div className="contact-actions"><a href={whatsappUrl} className="button-primary contact-whatsapp-button" target={whatsapp ? "_blank" : undefined} rel={whatsapp ? "noreferrer" : undefined}><MessageCircle size={17} /> {t("chatWhatsapp")} <ArrowUpRight size={15} /></a></div>
          <div className="contact-details">
            <div><Mail size={15} /><span>{settings.contact_email}</span></div>
            <div><MapPin size={15} /><span>{settings.location}</span></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
