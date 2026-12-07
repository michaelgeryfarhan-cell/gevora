import type { PortfolioData, Project, SiteSettings, Skill } from "@/lib/types";
import { defaultPublicContent } from "@/lib/public-content";

export const defaultSettings: SiteSettings = {
  site_name: "GEVORA",
  owner_name: "GEVORA",
  job_title: "Web Developer & UI Designer",
  hero_greeting: "Hi, I'm",
  hero_description: "Saya membantu bisnis dan brand membangun website yang responsif, mudah digunakan, dan disusun sesuai tujuan. Mulai dari landing page hingga aplikasi web dengan fitur dan dashboard sesuai kebutuhan.",
  about_title: "Kerja bareng yang jelas sejak percakapan pertama.",
  about_title_en: "A clear process, from the first conversation.",
  about_description: "Saya berfokus pada pembuatan website dengan struktur informasi yang jelas, tampilan responsif, dan alur yang mudah dipahami. Setiap proyek dimulai dengan memahami kebutuhan, menyepakati ruang lingkup, lalu membangun dan meninjau hasilnya bersama.",
  location: "Indonesia",
  contact_email: "",
  whatsapp_number: "",
  hero_description_en: "I help businesses and brands build responsive, easy-to-use websites shaped around their goals—from landing pages to web applications with the features and dashboard they need.",
  about_description_en: "I focus on websites with clear information structure, responsive layouts, and intuitive flows. Each project starts with understanding the requirements, agreeing on the scope, then building and reviewing the result together.",
  profile_image_url: "/images/profile.png",
  about_image_url: "",
  contact_image_url: "",
  footer_text: "Crafted with focus, curiosity, and a little orange energy.",
  instagram_url: "",
  github_url: "",
  linkedin_url: "",
  youtube_url: "",
  public_content: defaultPublicContent,
};

export const defaultSkills: Skill[] = [
  { id: 1, name: "Next.js", category: "Framework", icon_key: null, display_order: 1 },
  { id: 2, name: "React", category: "Frontend", icon_key: null, display_order: 2 },
  { id: 3, name: "TypeScript", category: "Language", icon_key: null, display_order: 3 },
  { id: 4, name: "Tailwind CSS", category: "Styling", icon_key: null, display_order: 4 },
  { id: 5, name: "MySQL", category: "Database", icon_key: null, display_order: 5 },
  { id: 6, name: "GSAP & Motion", category: "Animation", icon_key: null, display_order: 6 },
  { id: 7, name: "Git & GitHub", category: "Workflow", icon_key: null, display_order: 7 },
];

export const defaultProjects: Project[] = [
  { id: 1, title: "KICKS", title_en: "KICKS", slug: "kicks", description: "Proyek personal untuk latihan desain antarmuka dan pengembangan web. Detail fitur dan hasil akhirnya dapat dilihat melalui materi proyek yang tersedia.", description_en: "A personal project for practicing interface design and web development. Specific features and outcomes are shown through the available project materials.", category: "Proyek Personal", category_en: "Personal Project", cover_image: "", project_url: "", repo_url: "", featured: 1, display_order: 1 },
  { id: 2, title: "RE:PHONE", title_en: "RE:PHONE", slug: "re-phone", description: "Proyek personal untuk latihan menyusun pengalaman pengguna dan mengimplementasikan website. Detail fitur dan hasil akhirnya dapat dilihat melalui materi proyek yang tersedia.", description_en: "A personal project for practicing user experience and implementing a website. Specific features and outcomes are shown through the available project materials.", category: "Proyek Personal", category_en: "Personal Project", cover_image: "", project_url: "", repo_url: "", featured: 0, display_order: 2 },
];

export const defaultPricing = [
  { id: 1, title: "Landing Page", title_en: "Landing Page", slug: "landing-page", subtitle: "Halaman promosi untuk produk, jasa, atau campaign.", subtitle_en: "A focused page for products, services, or campaigns.", price_label: "Rp750.000", billing_note: "Sekali bayar · scope standar", features: ["1 halaman responsif", "Desain modern dan rapi", "Tombol WhatsApp / CTA", "Form inquiry sederhana", "SEO dasar", "1 kali revisi"], features_en: ["1 responsive page", "Modern, polished design", "WhatsApp / CTA button", "Simple inquiry form", "Basic SEO setup", "1 revision"], featured: 0, cta_label: "Pilih Landing Page", display_order: 1, is_active: 1 },
  { id: 2, title: "Company Profile", title_en: "Company Profile", slug: "company-profile", subtitle: "Website profesional untuk memperkenalkan bisnis Anda.", subtitle_en: "A professional website to introduce your business.", price_label: "Rp1.500.000", billing_note: "Sekali bayar · 3–5 halaman", features: ["3–5 halaman utama", "Profil, layanan, dan portofolio", "Tampilan responsif", "Integrasi WhatsApp & peta", "SEO dasar", "2 kali revisi"], features_en: ["3–5 core pages", "About, services, and portfolio", "Responsive layout", "WhatsApp and map integration", "Basic SEO setup", "2 revisions"], featured: 1, cta_label: "Pilih Company Profile", display_order: 2, is_active: 1 },
  { id: 3, title: "Full-Stack Website", title_en: "Full-Stack Website", slug: "full-stack-website", subtitle: "Website dengan database, login, dan admin dashboard.", subtitle_en: "A website with database, authentication, and an admin dashboard.", price_label: "Mulai Rp3.500.000", billing_note: "Harga awal · sesuai fitur", features: ["UI responsif dan interaktif", "Database MySQL", "Login dan autentikasi", "Admin dashboard", "CRUD data inti", "Testing dan deployment setup"], features_en: ["Responsive, interactive UI", "MySQL database", "Login and authentication", "Admin dashboard", "Core data management (CRUD)", "Testing and deployment setup"], featured: 0, cta_label: "Diskusikan Full-Stack", display_order: 3, is_active: 1 },
  { id: 4, title: "Custom Web App", title_en: "Custom Web App", slug: "custom-web-app", subtitle: "Sistem khusus sesuai alur kerja dan kebutuhan bisnis.", subtitle_en: "A tailored system for your business workflow and requirements.", price_label: "Konsultasi", billing_note: "Penawaran setelah discovery", features: ["Analisis kebutuhan", "Fitur dan role khusus", "Integrasi API sesuai kebutuhan", "Database dan dashboard", "Estimasi dan timeline terukur"], features_en: ["Requirements discovery", "Custom features and roles", "API integrations as needed", "Database and dashboard", "Scoped estimate and timeline"], featured: 0, cta_label: "Konsultasi Gratis", display_order: 4, is_active: 1 },
];

export const defaultPortfolio: PortfolioData = {
  settings: defaultSettings,
  skills: defaultSkills,
  projects: defaultProjects,
};
