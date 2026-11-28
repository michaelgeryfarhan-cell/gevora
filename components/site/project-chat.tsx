"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, MessageCircle, Send, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useExperience } from "./experience-provider";

type FormValues = { name: string; brand: string; type: string; packageSlug: string; budget: string; timeline: string; brief: string };
const initial: FormValues = { name: "", brand: "", type: "Landing Page", packageSlug: "", budget: "Rp1–3 juta", timeline: "Fleksibel", brief: "" };

export function ProjectChat({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useExperience();
  const [form, setForm] = useState<FormValues>(initial);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("package");
    if (slug) setForm((current) => ({ ...current, packageSlug: slug }));
  }, []);

  const packageLabel = useMemo(() => {
    const item = form.packageSlug;
    const translated: Record<string, string> = { "landing-page": t("landing"), "company-profile": t("company"), "full-stack-website": t("fullStack"), "custom-web-app": t("custom") };
    return translated[item] || t("notSure");
  }, [form.packageSlug, t]);

  const typeLabel = form.type === "Landing Page" ? t("landing") : form.type === "Company Profile" ? t("company") : form.type === "Full-Stack Website" ? t("fullStack") : t("custom");
  const budgetLabel = locale === "en" ? ({ "Di bawah Rp1 juta": "Under IDR 1 million", "Rp1–3 juta": "IDR 1–3 million", "Rp3–5 juta": "IDR 3–5 million", "Di atas Rp5 juta / diskusi": "Above IDR 5 million / discuss" }[form.budget] || form.budget) : form.budget;
  const timelineLabel = locale === "en" ? ({ "Secepatnya": "As soon as possible", "1–2 minggu": "1–2 weeks", "1 bulan atau lebih": "1 month or more", "Fleksibel": "Flexible" }[form.timeline] || form.timeline) : form.timeline;

  const summary = useMemo(() => {
    const lines = locale === "en" ? [
      "Hello! I'd like to discuss a website project.",
      `Name: ${form.name || "-"}`,
      `Business / brand: ${form.brand || "-"}`,
      `Website type: ${typeLabel || "-"}`,
      `Package: ${packageLabel}`,
      `Estimated budget: ${budgetLabel || "-"}`,
      `Timeline: ${timelineLabel || "-"}`,
      `Project brief: ${form.brief || "-"}`,
    ] : [
      "Halo! Saya ingin konsultasi mengenai pembuatan website.",
      `Nama: ${form.name || "-"}`,
      `Bisnis / brand: ${form.brand || "-"}`,
      `Jenis website: ${typeLabel || "-"}`,
      `Paket: ${packageLabel}`,
      `Perkiraan budget: ${form.budget || "-"}`,
      `Target pengerjaan: ${form.timeline || "-"}`,
      `Kebutuhan proyek: ${form.brief || "-"}`,
    ];
    return lines.join("\n");
  }, [form, locale, t, packageLabel, budgetLabel, timelineLabel, typeLabel]);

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
    const phone = (settings.whatsapp_number || "").replace(/\D/g, "");
    if (!phone) {
      setError(t("missingWhatsapp"));
      return;
    }
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(summary)}`;
    const popup = window.open(url, "_blank");
    if (popup) popup.opener = null;
    else window.location.assign(url);
    setSent(true);
  }

  const typeOptions = [
    { value: "Landing Page", label: t("landing") },
    { value: "Company Profile", label: t("company") },
    { value: "Full-Stack Website", label: t("fullStack") },
    { value: "Custom Web App", label: t("custom") },
  ];
  const packageOptions = [
    { value: "landing-page", label: t("landing") },
    { value: "company-profile", label: t("company") },
    { value: "full-stack-website", label: t("fullStack") },
    { value: "custom-web-app", label: t("custom") },
    { value: "", label: t("notSure") },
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
        <Link href="/#services" className="chat-back-link"><ArrowLeft size={15} /> {t("backHome")}</Link>
        <span className="chat-eyebrow"><Sparkles size={13} /> {t("chatStep")}</span>
        <h1>{t("chatTitle")}</h1>
        <p>{t("chatDescription")}</p>
      </div>
      <div className="chat-workspace">
        <form className="chat-form" onSubmit={sendToWhatsApp}>
          <div className="chat-form-grid">
            <label>{t("yourName")}<input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder={t("namePlaceholder")} required minLength={2} maxLength={100} /></label>
            <label>{t("businessName")}<input value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder={t("brandPlaceholder")} maxLength={120} /></label>
            <label>{t("websiteType")}<select value={form.type} onChange={(e) => set("type", e.target.value)}>{typeOptions.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
            <label>{t("package")}<select value={form.packageSlug} onChange={(e) => set("packageSlug", e.target.value)}>{packageOptions.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
            <label>{t("budget")}<select value={form.budget} onChange={(e) => set("budget", e.target.value)}>{budgetOptions.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
            <label>{t("timeline")}<select value={form.timeline} onChange={(e) => set("timeline", e.target.value)}>{timelineOptions.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
            <label className="chat-field-full">{t("projectBrief")}<textarea value={form.brief} onChange={(e) => set("brief", e.target.value)} placeholder={t("briefPlaceholder")} minLength={8} maxLength={2500} rows={5} required /></label>
          </div>
          <div className="chat-form-foot">
            <p>{t("privacyNote")}</p>
            {error ? <p className="chat-error" role="alert">{error}</p> : null}
            {sent ? <p className="chat-success" role="status">{locale === "en" ? "Your WhatsApp draft has been opened." : "Draft pesan WhatsApp sudah dibuka."}</p> : null}
            <button className="button-primary chat-submit" type="submit"><MessageCircle size={17} /> {t("sendWhatsapp")} <ArrowUpRight size={15} /></button>
          </div>
        </form>
        <aside className="chat-preview-card">
          <div className="chat-preview-head"><span className="chat-avatar"><MessageCircle size={18} /></span><div><strong>WhatsApp</strong><small>{locale === "en" ? "Message preview" : "Pratinjau pesan"}</small></div><span className="chat-online-dot" /></div>
          <h2>{t("chatPreview")}</h2>
          <pre>{summary}</pre>
          <div className="chat-preview-bottom"><span><Send size={13} /> {locale === "en" ? "Ready to send" : "Siap dikirim"}</span><small>{locale === "en" ? "Opens WhatsApp" : "Membuka WhatsApp"}</small></div>
        </aside>
      </div>
    </main>
  );
}
