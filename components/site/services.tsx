"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Building2, Code2, PanelsTopLeft, Check } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { useExperience } from "./experience-provider";

const services = {
  id: [
    {
      number: "01",
      title: "Landing Page",
      description: "Halaman yang fokus memperkenalkan produk atau layanan, membangun kepercayaan, dan mengarahkan pengunjung untuk mengambil tindakan.",
      points: ["Desain fokus konversi", "Responsif di semua perangkat", "CTA dan integrasi WhatsApp"],
      icon: PanelsTopLeft,
      tag: "Untuk campaign & peluncuran",
    },
    {
      number: "02",
      title: "Business Website",
      description: "Website profesional untuk memperkuat kredibilitas bisnis, menampilkan layanan, dan membuat informasi usaha mudah ditemukan.",
      points: ["Profil dan halaman layanan", "Portofolio atau katalog", "SEO teknis dasar"],
      icon: Building2,
      tag: "Untuk brand & perusahaan",
    },
    {
      number: "03",
      title: "Full-Stack Application",
      description: "Aplikasi web yang dirancang mengikuti alur kerja bisnis, dengan database, autentikasi, dan dashboard pengelolaan.",
      points: ["Database dan autentikasi", "Admin dashboard dan CRUD", "Integrasi API sesuai kebutuhan"],
      icon: Code2,
      tag: "Untuk sistem dan operasional",
    },
  ],
  en: [
    {
      number: "01",
      title: "Landing Page",
      description: "A focused page that introduces a product or service, builds trust, and guides visitors toward a clear action.",
      points: ["Conversion-focused design", "Responsive across devices", "CTA and WhatsApp integration"],
      icon: PanelsTopLeft,
      tag: "For campaigns & launches",
    },
    {
      number: "02",
      title: "Business Website",
      description: "A professional website that strengthens business credibility, presents your services, and makes your brand easier to discover.",
      points: ["Company and service pages", "Portfolio or product catalog", "Technical SEO essentials"],
      icon: Building2,
      tag: "For brands & businesses",
    },
    {
      number: "03",
      title: "Full-Stack Application",
      description: "A web application shaped around your workflow, with a database, authentication, and a management dashboard.",
      points: ["Database and authentication", "Admin dashboard and CRUD", "API integrations when needed"],
      icon: Code2,
      tag: "For systems & operations",
    },
  ],
} as const;

export function Services() {
  const { locale } = useExperience();
  const content = services[locale];

  return (
    <section className="services-section section-container" id="services">
      <SectionHeading
        eyebrow={locale === "id" ? "LAYANAN YANG SAYA KERJAKAN" : "WHAT I CAN HELP YOU BUILD"}
        title={locale === "id" ? "Solusi Digital untuk Bisnis Anda" : "Digital Solutions for Your Business"}
        description={locale === "id"
          ? "Setiap proyek dimulai dari tujuan dan kebutuhan Anda. Ruang lingkup serta penawaran dibahas secara personal."
          : "Every project starts with your goals and requirements. Scope and proposals are discussed around your needs."}
      />

      <div className="services-grid">
        {content.map((service, index) => {
          const Icon = service.icon;
          return (
            <motion.article
              className="service-card"
              key={service.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.58, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -7, transition: { duration: 0.22 } }}
            >
              <div className="service-card-top">
                <span className="service-number">{service.number}</span>
                <span className="service-icon"><Icon size={21} strokeWidth={1.8} /></span>
              </div>
              <span className="service-tag">{service.tag}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <ul>
                {service.points.map((point) => (
                  <li key={point}><Check size={14} aria-hidden="true" />{point}</li>
                ))}
              </ul>
              <Link href="/chat" className="service-card-link">
                {locale === "id" ? "Diskusikan layanan" : "Discuss this service"}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </motion.article>
          );
        })}
      </div>
      <p className="services-footnote">
        {locale === "id"
          ? "Butuh solusi di luar daftar ini? Ceritakan kebutuhan Anda dan kita susun ruang lingkup yang sesuai."
          : "Need something beyond these services? Tell me what you have in mind and we can shape the right scope together."}
      </p>
    </section>
  );
}
