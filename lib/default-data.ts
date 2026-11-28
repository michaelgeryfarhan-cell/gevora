import type { PortfolioData, Project, SiteSettings, Skill } from "@/lib/types";

export const defaultSettings: SiteSettings = {
  site_name: "GEVORA",
  owner_name: "GEVORA",
  job_title: "Full Stack Developer & UI Designer",
  hero_greeting: "Hi, I'm",
  hero_description: "Saya membangun website modern, responsif, dan interaktif dengan perhatian pada detail, performa, serta pengalaman pengguna. Mari wujudkan ide digital Anda menjadi produk yang berfungsi dengan baik.",
  about_title: "Tentang Saya",
  about_title_en: "About Me",
  about_description: "Saya adalah developer yang senang mengubah ide menjadi pengalaman digital yang rapi, cepat, dan mudah digunakan. Saya menggabungkan pengembangan front-end, back-end, dan desain antarmuka untuk membuat solusi yang benar-benar membantu bisnis berkembang.",
  education_stat: "5+",
  experience_stat: "10+",
  projects_stat: "100+",
  location: "Indonesia",
  contact_email: "hello@example.com",
  whatsapp_number: "",
  hero_description_en: "I build modern, responsive, and interactive websites with attention to detail, performance, and user experience. Let’s turn your digital idea into a product that works beautifully.",
  about_description_en: "I enjoy turning ideas into polished, fast, and easy-to-use digital experiences. I combine front-end, back-end, and interface design to create solutions that help businesses grow.",
  cv_url: "",
  profile_image_url: "/images/profile.png",
  about_image_url: "",
  contact_image_url: "",
  footer_text: "Crafted with focus, curiosity, and a little orange energy.",
  instagram_url: "https://instagram.com/",
  github_url: "https://github.com/",
  linkedin_url: "https://linkedin.com/",
  youtube_url: "https://youtube.com/",
};

export const defaultSkills: Skill[] = [
  { id: 1, name: "Laravel", category: "Backend", proficiency: 95, color: "#ff7b36", display_order: 1 },
  { id: 2, name: "Framer Motion", category: "Animation", proficiency: 88, color: "#b95cff", display_order: 2 },
  { id: 3, name: "Vue", category: "Frontend", proficiency: 90, color: "#41b883", display_order: 3 },
  { id: 4, name: "React", category: "Frontend", proficiency: 92, color: "#61dafb", display_order: 4 },
  { id: 5, name: "Tailwind CSS", category: "Styling", proficiency: 94, color: "#22c5d8", display_order: 5 },
  { id: 6, name: "Firebase", category: "Backend", proficiency: 84, color: "#ffca28", display_order: 6 },
  { id: 7, name: "Python", category: "Programming", proficiency: 82, color: "#28b98b", display_order: 7 },
  { id: 8, name: "Vite", category: "Tooling", proficiency: 89, color: "#bd65ed", display_order: 8 },
];

export const defaultProjects: Project[] = [
  { id: 1, title: "E-Commerce Platform", title_en: "E-Commerce Platform", slug: "e-commerce-platform", description: "Platform belanja online dengan katalog produk dan checkout yang ringkas.", description_en: "An online store with a product catalog and a streamlined checkout flow.", category: "Web App", category_en: "Web App", cover_image: "", project_url: "", repo_url: "", featured: 1, display_order: 1 },
  { id: 2, title: "Fitness Tracker App", title_en: "Fitness Tracker App", slug: "fitness-tracker-app", description: "Dashboard aktivitas dan progres kebugaran dengan visualisasi data.", description_en: "An activity and fitness progress dashboard with clear data visualizations.", category: "Mobile App", category_en: "Mobile App", cover_image: "", project_url: "", repo_url: "", featured: 0, display_order: 2 },
  { id: 3, title: "AI Content Generator", title_en: "AI Content Generator", slug: "ai-content-generator", description: "Workspace untuk menyusun ide, draft, dan kalender konten.", description_en: "A workspace for organizing ideas, drafts, and a content calendar.", category: "AI Tool", category_en: "AI Tool", cover_image: "", project_url: "", repo_url: "", featured: 1, display_order: 3 },
  { id: 4, title: "Crypto Dashboard", title_en: "Crypto Dashboard", slug: "crypto-dashboard", description: "Dashboard market dengan ringkasan aset dan perubahan harga.", description_en: "A market dashboard with asset summaries and price movements.", category: "Dashboard", category_en: "Dashboard", cover_image: "", project_url: "", repo_url: "", featured: 0, display_order: 4 },
  { id: 5, title: "Task Management", title_en: "Task Management", slug: "task-management", description: "Manajemen pekerjaan dengan status, prioritas, dan kolaborasi tim.", description_en: "A task manager for tracking status, priorities, and team collaboration.", category: "Productivity", category_en: "Productivity", cover_image: "", project_url: "", repo_url: "", featured: 0, display_order: 5 },
  { id: 6, title: "Real Estate Platform", title_en: "Real Estate Platform", slug: "real-estate-platform", description: "Katalog properti dengan pencarian, filter, dan detail listing.", description_en: "A property catalog with search, filters, and detailed listings.", category: "Web App", category_en: "Web App", cover_image: "", project_url: "", repo_url: "", featured: 0, display_order: 6 },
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
  pricing: defaultPricing,
};
