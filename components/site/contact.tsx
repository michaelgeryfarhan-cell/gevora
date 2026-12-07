"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import type { PublicContent, SiteSettings } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

export function Contact({ settings, content }: { settings: SiteSettings; content: PublicContent["contact"] }) {
  const { locale } = useExperience();
  const whatsapp = (settings.whatsapp_number || "").replace(/\D/g, "");
  const whatsappUrl = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(locale === "en" ? "Hello, I'd like to discuss a website project." : "Halo, saya ingin berdiskusi mengenai pembuatan website.")}`
    : "";
  const email = (settings.contact_email || "").trim();
  const hasRealEmail = Boolean(email && !/example\.com|your@email|hello@example/i.test(email));
  const emailSubject = locale === "en" ? "Website project inquiry" : "Konsultasi proyek website";
  const emailBody = locale === "en"
    ? "Hello GEVORA,\n\nI would like to discuss a website project.\n\nName: \nBusiness / brand: \nWebsite needs: \nTarget timeline: \n\nThank you."
    : "Halo GEVORA,\n\nSaya ingin berdiskusi mengenai pembuatan website.\n\nNama: \nBisnis / brand: \nKebutuhan website: \nTarget waktu: \n\nTerima kasih.";
  const emailParams = new URLSearchParams({ view: "cm", fs: "1", to: email, su: emailSubject, body: emailBody });
  const gmailComposeUrl = `https://mail.google.com/mail/?${emailParams.toString()}`;

  return (
    <section className="contact-section section-container" id="contact">
      <SectionHeading eyebrow={content.eyebrow[locale]} title={content.title[locale]} description={content.description[locale]} />
      <div className="contact-cta-layout">
        <motion.div className="contact-visual" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}>
          <div className="contact-glow" />
          <motion.div className="contact-message-bubble" animate={{ y: [0, -7, 0], rotate: [0, 1.2, 0] }} transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}><MessageCircle size={25} /><span>{locale === "en" ? "Let's plan it." : "Mari rencanakan."}</span></motion.div>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6.6, repeat: Infinity, ease: "easeInOut"}}>
            <Image src={settings.contact_image_url || settings.profile_image_url || "/images/profile.png"} alt={`${settings.owner_name} — contact`} width={660} height={840} className="contact-character" unoptimized />
          </motion.div>
        </motion.div>
        <motion.div className="contact-cta-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .7 }}>
          <span className="contact-cta-icon"><MessageCircle size={23} /></span>
          <span className="contact-cta-overline">{locale === "en" ? "START WITH A CONVERSATION" : "MULAI DARI DISKUSI"}</span>
          <h3>{content.cardTitle[locale]}</h3>
          <p>{content.cardBody[locale]}</p>
          <div className="contact-actions">
            {whatsappUrl ? (
              <a href={whatsappUrl} className="button-primary contact-whatsapp-button" target="_blank" rel="noreferrer"><MessageCircle size={17} /> {content.whatsappCta[locale]}</a>
            ) : null}
            {hasRealEmail ? (
              <a href={gmailComposeUrl} target="_blank" rel="noreferrer" className="button-outline contact-email-button">
                <Mail size={17} /> {content.emailCta[locale]}
              </a>
            ) : null}
            <Link href="/chat" className="button-outline contact-brief-button">{content.briefCta[locale]}</Link>
          </div>
          {!whatsappUrl ? <p className="contact-setup-note">{locale === "en" ? "WhatsApp is not configured yet. You can still prepare a project brief here." : "WhatsApp belum diatur. Anda tetap bisa menyiapkan brief proyek melalui formulir ini."}</p> : null}
          <div className="contact-details">
            {settings.location ? <div><MapPin size={15} /><span>{settings.location}</span></div> : null}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
