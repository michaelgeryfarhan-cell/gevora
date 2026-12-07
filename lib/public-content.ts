import type { FontPreset, LocalizedCopy, PublicContent, PublicSectionCopy } from "@/lib/types";

const copy = (id: string, en: string): LocalizedCopy => ({ id, en });

export const defaultPublicContent: PublicContent = {
  typography: { headingFont: "inter", bodyFont: "inter" },
  hero: {
    eyebrow: copy("WEB DEVELOPMENT UNTUK BISNIS & BRAND", "WEB DEVELOPMENT FOR BUSINESSES & BRANDS"),
    headlineLead: copy("Website yang membantu", "Websites that help"),
    headlineAccent: copy("bisnis Anda", "your business"),
    headlineEnding: copy("tampil meyakinkan.", "look more credible."),
    primaryCta: copy("Diskusikan Proyek", "Discuss a Project"),
    secondaryCta: copy("Lihat Karya", "View Projects"),
    proofPoints: {
      id: ["Responsif di mobile", "Scope kerja jelas", "Komunikasi langsung"],
      en: ["Mobile-first delivery", "Clear project scope", "Direct communication"],
    },
  },
  projects: {
    eyebrow: copy("KARYA PILIHAN", "SELECTED WORK"),
    title: copy("Lihat lebih dekat apa yang saya bangun.", "A closer look at what I build."),
    description: copy("Proyek personal dan eksplorasi mandiri yang menunjukkan pendekatan saya dalam desain antarmuka dan pengembangan web.", "Personal projects and hands-on explorations that show my approach to interface design and web development."),
  },
  services: {
    eyebrow: copy("LAYANAN YANG BISA ANDA PESAN", "WAYS I CAN HELP"),
    title: copy("Mulai dari kebutuhan bisnis Anda.", "Start with what your business needs."),
    description: copy("Ruang lingkup, fitur, dan estimasi dibahas terlebih dahulu supaya ekspektasi dan hasil kerja sama-sama jelas.", "Scope, features, and estimates are discussed first so expectations and deliverables are clear for both sides."),
    footnote: copy("Belum yakin layanan mana yang cocok? Mulai dari konsultasi singkat—fitur dan estimasi akan dibahas setelah kebutuhan dipahami.", "Not sure which service fits? Start with a short consultation. Features and estimates can be discussed once the requirements are clear."),
    cardCta: copy("Diskusikan kebutuhan ini", "Discuss this service"),
    items: [
      {
        slug: "landing-page",
        title: copy("Landing Page", "Landing Page"),
        audience: copy("Untuk promosi produk & campaign", "For products & campaigns"),
        description: copy("Satu halaman terarah untuk memperkenalkan produk, campaign, atau layanan dan mengajak pengunjung mengambil langkah berikutnya.", "A focused page for a product, campaign, or service that guides visitors toward a clear next step."),
        points: { id: ["Struktur konten dan CTA yang jelas", "Tampilan responsif untuk mobile dan desktop", "Form inquiry atau tombol WhatsApp sesuai kebutuhan"], en: ["Clear content structure and CTA", "Responsive mobile and desktop layout", "Inquiry form or WhatsApp button when needed"] },
      },
      {
        slug: "company-profile",
        title: copy("Business Website", "Business Website"),
        audience: copy("Untuk brand & bisnis", "For brands & businesses"),
        description: copy("Website bisnis yang membantu calon pelanggan memahami siapa Anda, apa yang ditawarkan, dan bagaimana cara menghubungi bisnis Anda.", "A business website that helps potential customers understand who you are, what you offer, and how to reach you."),
        points: { id: ["Halaman profil, layanan, dan kontak", "Galeri, portofolio, atau katalog bila diperlukan", "Fondasi SEO teknis dan struktur konten"], en: ["About, services, and contact pages", "Gallery, portfolio, or catalog when needed", "Technical SEO and content structure basics"] },
      },
      {
        slug: "full-stack-website",
        title: copy("Custom Web Application", "Custom Web Application"),
        audience: copy("Untuk proses & operasional", "For systems & operations"),
        description: copy("Aplikasi web dengan alur kerja dan fitur yang disusun berdasarkan kebutuhan operasional, bukan sekadar tampilan halaman.", "A web application shaped around your workflow and operational needs, beyond a collection of static pages."),
        points: { id: ["Perencanaan alur dan kebutuhan data", "Login, database, dan dashboard sesuai scope", "Integrasi API serta pengujian fitur yang disepakati"], en: ["Workflow and data requirements planning", "Login, database, and dashboard within scope", "API integration and agreed feature testing"] },
      },
    ],
  },
  about: {
    eyebrow: copy("CARA SAYA BEKERJA", "A PRACTICAL COLLABORATION"),
    principles: [
      { title: copy("Pahami kebutuhan dulu", "Understand first"), description: copy("Mulai dari tujuan, calon pengguna, dan masalah yang ingin diselesaikan website.", "Start with your goals, audience, and the problem the website should solve.") },
      { title: copy("Bangun dengan tujuan", "Build with purpose"), description: copy("Jaga struktur tetap jelas, tampilan responsif, dan alur mudah dipahami.", "Keep the structure clear, the interface responsive, and the experience easy to follow.") },
      { title: copy("Komunikasi tetap terbuka", "Keep communication open"), description: copy("Tinjau progres bersama dan sepakati langkah berikutnya sebelum lanjut.", "Review progress together and agree on the next step before moving forward.") },
    ],
    contactLink: copy("Ceritakan proyek Anda", "Tell me about your project"),
  },
  skills: {
    eyebrow: copy("TOOLS & TEKNOLOGI", "TOOLS & TECHNOLOGY"),
    title: copy("Teknologi yang saya gunakan.", "Tools I work with."),
    description: copy("Teknologi dipilih mengikuti kebutuhan dan ruang lingkup teknis setiap proyek.", "The tools are selected based on each project's requirements and technical scope."),
  },
  process: {
    eyebrow: copy("PROSES KERJA", "WORKING PROCESS"),
    title: copy("Alur kerja yang jelas dari awal sampai selesai.", "A clear process from start to handover."),
    description: copy("Anda tahu apa yang dibahas, dikerjakan, ditinjau, dan diserahkan pada setiap tahap.", "You know what is being discussed, built, reviewed, and delivered at each stage."),
    steps: [
      { title: copy("Diskusi kebutuhan", "Discuss the brief"), description: copy("Kita bahas tujuan website, target pengguna, konten, fitur, dan prioritas proyek.", "We discuss the website goal, audience, content, features, and project priorities.") },
      { title: copy("Sepakati ruang lingkup", "Agree on the scope"), description: copy("Fitur, hasil kerja, tahapan, estimasi, dan timeline disepakati sebelum pengerjaan.", "Features, deliverables, stages, estimate, and timeline are agreed before work begins.") },
      { title: copy("Desain dan development", "Design and development"), description: copy("Struktur dan antarmuka dibuat, lalu fitur dikembangkan sesuai ruang lingkup.", "The structure and interface are designed, then features are built to the agreed scope.") },
      { title: copy("Review dan serah terima", "Review and handover"), description: copy("Hasil diuji bersama, revisi sesuai kesepakatan diselesaikan, lalu file atau akses diserahkan.", "We test the result, complete agreed revisions, and hand over the files or access.") },
    ],
  },
  footer: { text: copy("Dibangun dengan perhatian pada detail dan kebutuhan pengguna.", "Built with attention to detail and user needs.") },
  contact: {
    eyebrow: copy("MULAI DARI DISKUSI", "START WITH A CONVERSATION"),
    title: copy("Ada rencana membuat website?", "Have a website in mind?"),
    description: copy("Ceritakan tujuan dan kebutuhan Anda. Kita bisa memperjelas ruang lingkupnya bersama.", "Share a little about the goal and what you need. We can clarify the scope together."),
    cardTitle: copy("Ceritakan website yang Anda butuhkan.", "Tell me what you need."),
    cardBody: copy("Sampaikan tujuan, fitur yang dibutuhkan, dan target waktu. Kita bahas ruang lingkupnya sebelum pengerjaan dimulai.", "Share the goal, required features, and target timeline. We can discuss the scope before work begins."),
    whatsappCta: copy("Chat via WhatsApp", "Chat on WhatsApp"),
    emailCta: copy("Kirim email", "Send an email"),
    briefCta: copy("Siapkan brief proyek", "Prepare a project brief"),
  },
  seo: {
    title: copy("GEVORA — Web Developer & UI Designer", "GEVORA — Web Developer & UI Designer"),
    description: copy("GEVORA membantu bisnis membangun website responsif yang disusun sesuai tujuan dan kebutuhan proyek.", "GEVORA helps businesses build responsive websites shaped around their goals and project requirements."),
  },
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function readString(source: unknown, key: string, fallback: string, max = 2000): string {
  if (!isRecord(source) || typeof source[key] !== "string") return fallback;
  return (source[key] as string).trim().slice(0, max);
}

function readLocalized(source: unknown, fallback: LocalizedCopy): LocalizedCopy {
  return {
    id: readString(source, "id", fallback.id),
    en: readString(source, "en", fallback.en),
  };
}

function readLines(source: unknown, key: string, fallback: string[], maxItems = 8): string[] {
  if (!isRecord(source) || !Array.isArray(source[key])) return fallback;
  return (source[key] as unknown[])
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, maxItems);
}

function readSection(source: unknown, fallback: PublicSectionCopy): PublicSectionCopy {
  const record = isRecord(source) ? source : {};
  return {
    eyebrow: readLocalized(record.eyebrow, fallback.eyebrow),
    title: readLocalized(record.title, fallback.title),
    description: readLocalized(record.description, fallback.description),
  };
}

function readServiceItems(source: unknown): PublicContent["services"]["items"] {
  if (!Array.isArray(source)) return defaultPublicContent.services.items;
  const usedSlugs = new Set<string>();
  return source.filter(isRecord).slice(0, 8).map((item, index) => {
    const fallback = defaultPublicContent.services.items[index] || defaultPublicContent.services.items[0];
    const points = isRecord(item.points) ? item.points : {};
    let slug = readString(item, "slug", fallback.slug, 120)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 120);
    if (!slug || usedSlugs.has(slug)) slug = `service-${index + 1}`;
    while (usedSlugs.has(slug)) slug = `${slug}-${index + 1}`;
    usedSlugs.add(slug);
    return {
      slug,
      title: readLocalized(item.title, fallback.title),
      audience: readLocalized(item.audience, fallback.audience),
      description: readLocalized(item.description, fallback.description),
      points: {
        id: readLines(points, "id", fallback.points.id, 8),
        en: readLines(points, "en", fallback.points.en, 8),
      },
    };
  });
}

function readPrinciples(source: unknown): PublicContent["about"]["principles"] {
  if (!Array.isArray(source)) return defaultPublicContent.about.principles;
  return source.filter(isRecord).slice(0, 8).map((item, index) => {
    const fallback = defaultPublicContent.about.principles[index] || defaultPublicContent.about.principles[0];
    return { title: readLocalized(item.title, fallback.title), description: readLocalized(item.description, fallback.description) };
  });
}

function readSteps(source: unknown): PublicContent["process"]["steps"] {
  if (!Array.isArray(source)) return defaultPublicContent.process.steps;
  return source.filter(isRecord).slice(0, 8).map((item, index) => {
    const fallback = defaultPublicContent.process.steps[index] || defaultPublicContent.process.steps[0];
    return { title: readLocalized(item.title, fallback.title), description: readLocalized(item.description, fallback.description) };
  });
}

const fontPresets: FontPreset[] = ["inter", "system", "arial", "georgia"];
function readFont(source: unknown, key: string, fallback: FontPreset): FontPreset {
  if (!isRecord(source)) return fallback;
  const value = source[key];
  return typeof value === "string" && fontPresets.includes(value as FontPreset) ? value as FontPreset : fallback;
}

export function parsePublicContent(raw: unknown, legacyFooterText?: string | null): PublicContent {
  let source: unknown = raw;
  if (typeof raw === "string") {
    try { source = JSON.parse(raw); } catch { source = null; }
  }
  if (!isRecord(source)) return defaultPublicContent;

  const hero = isRecord(source.hero) ? source.hero : {};
  const projects = isRecord(source.projects) ? source.projects : {};
  const services = isRecord(source.services) ? source.services : {};
  const about = isRecord(source.about) ? source.about : {};
  const skills = isRecord(source.skills) ? source.skills : {};
  const process = isRecord(source.process) ? source.process : {};
  const contact = isRecord(source.contact) ? source.contact : {};
  const footer = isRecord(source.footer) ? source.footer : {};
  const seo = isRecord(source.seo) ? source.seo : {};
  const typography = isRecord(source.typography) ? source.typography : {};
  const heroPoints = isRecord(hero.proofPoints) ? hero.proofPoints : {};

  return {
    typography: {
      headingFont: readFont(typography, "headingFont", defaultPublicContent.typography.headingFont),
      bodyFont: readFont(typography, "bodyFont", defaultPublicContent.typography.bodyFont),
    },
    hero: {
      eyebrow: readLocalized(hero.eyebrow, defaultPublicContent.hero.eyebrow),
      headlineLead: readLocalized(hero.headlineLead, defaultPublicContent.hero.headlineLead),
      headlineAccent: readLocalized(hero.headlineAccent, defaultPublicContent.hero.headlineAccent),
      headlineEnding: readLocalized(hero.headlineEnding, defaultPublicContent.hero.headlineEnding),
      primaryCta: readLocalized(hero.primaryCta, defaultPublicContent.hero.primaryCta),
      secondaryCta: readLocalized(hero.secondaryCta, defaultPublicContent.hero.secondaryCta),
      proofPoints: {
        id: readLines(heroPoints, "id", defaultPublicContent.hero.proofPoints.id, 6),
        en: readLines(heroPoints, "en", defaultPublicContent.hero.proofPoints.en, 6),
      },
    },
    projects: readSection(projects, defaultPublicContent.projects),
    services: {
      ...readSection(services, defaultPublicContent.services),
      footnote: readLocalized(services.footnote, defaultPublicContent.services.footnote),
      cardCta: readLocalized(services.cardCta, defaultPublicContent.services.cardCta),
      items: readServiceItems(services.items),
    },
    about: {
      eyebrow: readLocalized(about.eyebrow, defaultPublicContent.about.eyebrow),
      principles: readPrinciples(about.principles),
      contactLink: readLocalized(about.contactLink, defaultPublicContent.about.contactLink),
    },
    skills: readSection(skills, defaultPublicContent.skills),
    process: {
      ...readSection(process, defaultPublicContent.process),
      steps: readSteps(process.steps),
    },
    footer: { text: readLocalized(footer.text, { id: legacyFooterText?.trim() || defaultPublicContent.footer.text.id, en: defaultPublicContent.footer.text.en }) },
    contact: {
      ...readSection(contact, defaultPublicContent.contact),
      cardTitle: readLocalized(contact.cardTitle, defaultPublicContent.contact.cardTitle),
      cardBody: readLocalized(contact.cardBody, defaultPublicContent.contact.cardBody),
      whatsappCta: readLocalized(contact.whatsappCta, defaultPublicContent.contact.whatsappCta),
      emailCta: readLocalized(contact.emailCta, defaultPublicContent.contact.emailCta),
      briefCta: readLocalized(contact.briefCta, defaultPublicContent.contact.briefCta),
    },
    seo: {
      title: readLocalized(seo.title, defaultPublicContent.seo.title),
      description: readLocalized(seo.description, defaultPublicContent.seo.description),
    },
  };
}

export function normalizePublicContent(raw: unknown): PublicContent {
  if (!isRecord(raw)) throw new Error("Konten publik tidak valid.");
  return parsePublicContent(raw);
}

export function fontStack(preset: FontPreset): string {
  const stacks: Record<FontPreset, string> = {
    inter: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    arial: 'Arial, Helvetica, sans-serif',
    georgia: 'Georgia, "Times New Roman", serif',
  };
  return stacks[preset] || stacks.inter;
}
