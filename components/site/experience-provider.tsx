"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";

export type Locale = "id" | "en";
export type Theme = "dark" | "light";

type ExperienceContextValue = {
  locale: Locale;
  theme: Theme;
  setLocale: (locale: Locale) => void;
  toggleTheme: () => void;
  t: (key: string) => string;
};

const messages: Record<Locale, Record<string, string>> = {
  id: {
    home: "Beranda", about: "Cara Kerja", skills: "Tools", projects: "Karya", services: "Layanan", process: "Proses", contact: "Kontak", planProject: "Isi Brief Proyek", viewWork: "Lihat Karya",
    hire: "Konsultasi", startProject: "Diskusikan Proyek", available: "TERBUKA UNTUK PROYEK BARU", heroKicker: "WEB DEVELOPMENT UNTUK BISNIS & BRAND",
    downloadCv: "Unduh CV", requestCv: "Minta CV", contactMe: "Hubungi Saya", scroll: "GULIR UNTUK MENJELAJAH",
    intro: "SEDIKIT TENTANG SAYA", education: "Pendidikan", experience: "Pengalaman", completed: "Proyek Selesai",
    skillsEyebrow: "TOOLS & TEKNOLOGI", skillsTitle: "Teknologi di balik setiap proyek", skillsDescription: "Teknologi dipilih mengikuti kebutuhan dan ruang lingkup proyek.",
    level: "TINGKAT KEMAMPUAN", advanced: "MAHIR", pro: "LANJUTAN", growing: "BERKEMBANG",
    selectedWork: "KARYA PILIHAN", projectsTitle: "Proyek personal", projectsDescription: "Eksplorasi mandiri yang menunjukkan pendekatan saya dalam desain antarmuka dan pengembangan web.",
    pricingEyebrow: "LAYANAN & INVESTASI", pricingTitle: "Paket Harga", pricingDescription: "Mulai dari kebutuhan sederhana. Pilih paket yang paling sesuai dengan tujuan bisnis Anda.",
    popular: "PALING DIPILIH", startingAt: "Mulai dari", discuss: "Diskusikan kebutuhan", choosePackage: "Pilih Paket", included: "Yang termasuk", notePrice: "Harga dapat disesuaikan dengan ruang lingkup dan kebutuhan proyek.",
    contactEyebrow: "MULAI DARI DISKUSI", contactTitle: "Ada rencana membuat website?", contactDescription: "Ceritakan tujuan dan kebutuhan Anda. Kita perjelas ruang lingkupnya bersama.",
    chatWhatsapp: "Chat via WhatsApp", email: "Email", location: "Lokasi", waHint: "Diskusi awal untuk memahami kebutuhan dan ruang lingkup proyek.",
    footerRights: "Hak cipta dilindungi.", crafted: "Dibuat dengan tujuan dan ketelitian.",
    chatTitle: "Mulai Proyek Anda", chatDescription: "Jawab beberapa pertanyaan singkat agar saya memahami kebutuhan website Anda.",
    chatStep: "RINGKASAN KEBUTUHAN", yourName: "Nama Anda", businessName: "Nama bisnis / brand", websiteType: "Jenis website", package: "Paket yang diminati", budget: "Perkiraan budget", timeline: "Target pengerjaan", projectBrief: "Ceritakan kebutuhan Anda", choose: "Pilih salah satu", sendWhatsapp: "Kirim ringkasan ke WhatsApp", backHome: "Kembali ke website", missingWhatsapp: "Nomor WhatsApp belum diatur. Silakan hubungi melalui email atau minta admin mengisi nomor WhatsApp di pengaturan website.", fillRequired: "Lengkapi nama dan ringkasan kebutuhan terlebih dahulu.",
    landing: "Landing Page", company: "Company Profile", fullStack: "Website Full-Stack", custom: "Aplikasi Web Custom", notSure: "Belum yakin", budgetSmall: "Di bawah Rp1 juta", budgetMedium: "Rp1–3 juta", budgetLarge: "Rp3–5 juta", budgetCustom: "Di atas Rp5 juta / diskusi", timelineFast: "Secepatnya", timelineWeek: "1–2 minggu", timelineMonth: "1 bulan atau lebih", timelineFlexible: "Fleksibel",
    chatPreview: "Pratinjau pesan konsultasi", privacyNote: "Data hanya digunakan untuk menyiapkan pesan konsultasi. Pesan tidak dikirim sampai Anda membuka WhatsApp atau email.",
    namePlaceholder: "Contoh: Budi", brandPlaceholder: "Nama usaha Anda", briefPlaceholder: "Contoh: Saya membutuhkan landing page untuk promosi produk...",
  },
  en: {
    home: "Home", about: "Approach", skills: "Tools", projects: "Work", services: "Services", process: "Process", contact: "Contact", planProject: "Project Brief", viewWork: "View Projects",
    hire: "Let's Talk", startProject: "Discuss a Project", available: "OPEN FOR NEW PROJECTS", heroKicker: "WEB DEVELOPMENT FOR BUSINESSES & BRANDS",
    downloadCv: "Download CV", requestCv: "Request CV", contactMe: "Contact Me", scroll: "SCROLL TO EXPLORE",
    intro: "A LITTLE INTRODUCTION", education: "Education", experience: "Years Experience", completed: "Projects Completed",
    skillsEyebrow: "TOOLS & TECHNOLOGY", skillsTitle: "The tools behind the work", skillsDescription: "The stack is selected based on each project's goals and scope.",
    level: "PROFICIENCY", advanced: "ADVANCED", pro: "PRO", growing: "GROWING",
    selectedWork: "SELECTED WORK", projectsTitle: "Personal projects", projectsDescription: "Independent explorations that show my approach to interface design and web development.",
    pricingEyebrow: "SERVICES & INVESTMENT", pricingTitle: "Pricing Packages", pricingDescription: "Start with what you need. Choose a package that fits your business goals.",
    popular: "MOST POPULAR", startingAt: "Starting at", discuss: "Let's discuss", choosePackage: "Choose Package", included: "What's included", notePrice: "Final pricing depends on project scope and requirements.",
    contactEyebrow: "START WITH A CONVERSATION", contactTitle: "Have a website in mind?", contactDescription: "Share your goal and requirements. We can clarify the scope together.",
    chatWhatsapp: "Chat on WhatsApp", email: "Email", location: "Location", waHint: "An initial discussion to understand the project requirements and scope.",
    footerRights: "All rights reserved.", crafted: "Built with purpose and care.",
    chatTitle: "Start Your Project", chatDescription: "Answer a few quick questions so I can understand your website needs.",
    chatStep: "PROJECT BRIEF", yourName: "Your name", businessName: "Business / brand name", websiteType: "Website type", package: "Interested package", budget: "Estimated budget", timeline: "Preferred timeline", projectBrief: "Tell me about your project", choose: "Choose one", sendWhatsapp: "Send summary to WhatsApp", backHome: "Back to website", missingWhatsapp: "The WhatsApp number has not been configured yet. Please use email or ask the admin to add a WhatsApp number in website settings.", fillRequired: "Please enter your name and a short project brief.",
    landing: "Landing Page", company: "Company Profile", fullStack: "Full-Stack Website", custom: "Custom Web Application", notSure: "Not sure yet", budgetSmall: "Under IDR 1 million", budgetMedium: "IDR 1–3 million", budgetLarge: "IDR 3–5 million", budgetCustom: "Above IDR 5 million / discuss", timelineFast: "As soon as possible", timelineWeek: "1–2 weeks", timelineMonth: "1 month or more", timelineFlexible: "Flexible",
    chatPreview: "Inquiry message preview", privacyNote: "Your details are only used to prepare the inquiry. Nothing is sent until you open WhatsApp or email.",
    namePlaceholder: "e.g. Alex", brandPlaceholder: "Your business name", briefPlaceholder: "e.g. I need a landing page to promote my product...",
  },
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("id");
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem("portfolio-locale");
      const savedTheme = localStorage.getItem("portfolio-theme");
      if (savedLocale === "id" || savedLocale === "en") setLocaleState(savedLocale);
      if (savedTheme === "dark" || savedTheme === "light") setThemeState(savedTheme);
    } catch { /* Storage can be unavailable in strict browser contexts. */ }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = locale;
    try {
      localStorage.setItem("portfolio-theme", theme);
      localStorage.setItem("portfolio-locale", locale);
    } catch { /* Preferences remain active for this page session. */ }
  }, [theme, locale]);

  const value = useMemo<ExperienceContextValue>(() => ({
    locale,
    theme,
    setLocale: setLocaleState,
    toggleTheme: () => setThemeState((current) => current === "dark" ? "light" : "dark"),
    t: (key) => messages[locale][key] ?? messages.id[key] ?? key,
  }), [locale, theme]);

  return <ExperienceContext.Provider value={value}><MotionConfig reducedMotion="user">{children}</MotionConfig></ExperienceContext.Provider>;
}

export function useExperience() {
  const context = useContext(ExperienceContext);
  if (!context) throw new Error("useExperience must be used inside ExperienceProvider");
  return context;
}
