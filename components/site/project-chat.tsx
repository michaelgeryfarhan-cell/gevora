"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, MessageCircle, Send } from "lucide-react";
import type { PublicContent, SiteSettings } from "@/lib/types";
import { useExperience } from "./experience-provider";

type FormValues = { name: string; brand: string; serviceSlug: string; budget: string; timeline: string; brief: string };
const initial: FormValues = { name: "", brand: "", serviceSlug: "", budget: "Rp1–3 juta", timeline: "Fleksibel", brief: "" };

export function ProjectChat({ settings, services }: { settings: SiteSettings; services: PublicContent["services"]["items"] }) {
  const { locale, t } = useExperience();
  const [form, setForm] = useState<FormValues>(initial);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const phone = (settings.whatsapp_number || "").replace(/\D/g, "");
  const email = (settings.contact_email || "").trim();
  const hasRealEmail = Boolean(email && !/example\.com|your@email|hello@example/i.test(email));
  const contactChannel = phone ? "WhatsApp" : hasRealEmail ? "Email" : "Brief";

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("package");
    if (slug && services.some((service) => service.slug === slug)) {
      setForm((current) => ({ ...current, serviceSlug: slug }));
    }
  }, [services]);

  const selectedService = useMemo(
    () => services.find((service) => service.slug === form.serviceSlug),
    [form.serviceSlug, services],
  );
  const serviceLabel = selectedService?.title[locale] || t("notSure");
  const budgetLabel = locale === "en" ? ({ "Di bawah Rp1 juta": "Under IDR 1 million", "Rp1–3 juta": "IDR 1–3 million", "Rp3–5 juta": "IDR 3–5 million", "Di atas Rp5 juta / diskusi": "Above IDR 5 million / discuss" }[form.budget] || form.budget) : form.budget;
  const timelineLabel = locale === "en" ? ({ "Secepatnya": "As soon as possible", "1–2 minggu": "1–2 weeks", "1 bulan atau lebih": "1 month or more", "Fleksibel": "Flexible" }[form.timeline] || form.timeline) : form.timeline;

  const summary = useMemo(() => {
    const lines = locale === "en" ? [
      "Hello! I'd like to discuss a website project.",
      `Name: ${form.name || "-"}`,
      `Business / brand: ${form.brand || "-"}`,
      `Website type: ${serviceLabel || "-"}`,
      `Estimated budget: ${budgetLabel || "-"}`,
      `Timeline: ${timelineLabel || "-"}`,
      `Project brief: ${form.brief || "-"}`,
    ] : [
      "Halo! Saya ingin konsultasi mengenai pembuatan website.",
      `Nama: ${form.name || "-"}`,
      `Bisnis / brand: ${form.brand || "-"}`,
      `Jenis website: ${serviceLabel || "-"}`,
      `Perkiraan budget: ${form.budget || "-"}`,
      `Target pengerjaan: ${form.timeline || "-"}`,
      `Kebutuhan proyek: ${form.brief || "-"}`,
    ];
    return lines.join("\n");
  }, [form, locale, t, serviceLabel, budgetLabel, timelineLabel]);

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function sendToWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (form.name.trim().length < 2 || form.brief.trim().length < 8) {
      setError(t("fillRequired"));
      return;
    }
    if (phone) {
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(summary)}`;
      const popup = window.open(url, "_blank");
      if (popup) popup.opener = null;
      else window.location.assign(url);
      setSent(true);
      return;
    }

    if (hasRealEmail) {
      const subject = locale === "en" ? "Website project inquiry" : "Konsultasi proyek website";
      const gmailParams = new URLSearchParams({ view: "cm", fs: "1", to: email, su: subject, body: summary });
      const gmailUrl = `https://mail.google.com/mail/?${gmailParams.toString()}`;
      const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
      const popup = window.open(gmailUrl, "_blank");
      if (popup) popup.opener = null;
      else window.location.assign(mailtoUrl);
      setSent(true);
      return;
    }

    setError(t("missingWhatsapp"));
  }

  const serviceOptions = [
    { value: "", label: t("notSure") },
    ...services.map((service) => ({ value: service.slug, label: service.title[locale] })),
  ];
  const budgetOptions = [
    { value: "Di bawah Rp1 juta", label: t("budgetSmall") },
    { value: "Rp1–3 juta", label: t("budgetMedium") },
    { value: "Rp3–5 juta", label: t("budgetLarge") },
    { value: "Di atas Rp5 juta / diskusi", label: t("budgetCustom") },
  ];
  const timelineOptions = [
    { value: "Secepatnya", label: t("timelineFast") },
    { value: "1–2 minggu", label: t("timelineWeek") },
    { value: "1 bulan atau lebih", label: t("timelineMonth") },
    { value: "Fleksibel", label: t("timelineFlexible") },
  ];

  return (
    <main className="chat-page section-container">
      <div className="chat-page-intro">
        <div className="chat-page-topline">
          <Link href="/#services" className="chat-back-link"><ArrowLeft size={15} /> {t("backHome")}</Link>
          <span className="chat-eyebrow">{t("chatStep")}</span>
        </div>
        <h1>{t("chatTitle")}</h1>
        <p>{t("chatDescription")}</p>
      </div>
      <div className="chat-workspace">
        <form className="chat-form" onSubmit={sendToWhatsApp}>
          <div className="chat-form-grid">
            <label>{t("yourName")}<input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder={t("namePlaceholder")} required minLength={2} maxLength={100} /></label>
            <label>{t("businessName")}<input value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder={t("brandPlaceholder")} maxLength={120} /></label>
            <label>{t("websiteType")}<select value={form.serviceSlug} onChange={(e) => set("serviceSlug", e.target.value)}>{serviceOptions.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
            <label>{t("budget")}<select value={form.budget} onChange={(e) => set("budget", e.target.value)}>{budgetOptions.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
            <label>{t("timeline")}<select value={form.timeline} onChange={(e) => set("timeline", e.target.value)}>{timelineOptions.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
            <label className="chat-field-full">{t("projectBrief")}<textarea value={form.brief} onChange={(e) => set("brief", e.target.value)} placeholder={t("briefPlaceholder")} minLength={8} maxLength={2500} rows={5} required /></label>
          </div>
          <div className="chat-form-foot">
            <p>{t("privacyNote")}</p>
            {error ? <p className="chat-error" role="alert">{error}</p> : null}
            {sent ? <p className="chat-success" role="status">{contactChannel === "WhatsApp" ? (locale === "en" ? "Your WhatsApp draft has been opened." : "Draft pesan WhatsApp sudah dibuka.") : (locale === "en" ? "Your email draft has been opened." : "Draft email sudah dibuka.")}</p> : null}
            <button className="button-primary chat-submit" type="submit" disabled={!phone && !hasRealEmail}><MessageCircle size={17} />{phone ? t("sendWhatsapp") : hasRealEmail ? (locale === "en" ? "Prepare email inquiry" : "Siapkan email konsultasi") : (locale === "en" ? "Contact not configured" : "Kontak belum diatur")}</button>
            {!phone && !hasRealEmail ? <p className="chat-error" role="note">{t("missingWhatsapp")}</p> : null}
          </div>
        </form>
        <aside className="chat-preview-card">
          <div className="chat-preview-head"><span className="chat-avatar"><MessageCircle size={18} /></span><div><strong>{contactChannel}</strong><small>{locale === "en" ? "Message preview" : "Pratinjau pesan"}</small></div><span className="chat-online-dot" /></div>
          <h2>{t("chatPreview")}</h2>
          <pre>{summary}</pre>
          <div className="chat-preview-bottom"><span><Send size={13} /> {locale === "en" ? "Ready to prepare" : "Siap disiapkan"}</span><small>{contactChannel === "WhatsApp" ? (locale === "en" ? "Opens WhatsApp" : "Membuka WhatsApp") : contactChannel === "Email" ? "Email draft" : (locale === "en" ? "Waiting for contact setup" : "Menunggu kontak diatur")}</small></div>
        </aside>
      </div>
    </main>
  );
}
