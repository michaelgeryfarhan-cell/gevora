
export type LocalizedCopy = { id: string; en: string };
export type FontPreset = "inter" | "system" | "arial" | "georgia";
export type PublicSectionCopy = {
  eyebrow: LocalizedCopy;
  title: LocalizedCopy;
  description: LocalizedCopy;
};
export type PublicContent = {
  typography: { headingFont: FontPreset; bodyFont: FontPreset };
  hero: {
    eyebrow: LocalizedCopy;
    headlineLead: LocalizedCopy;
    headlineAccent: LocalizedCopy;
    headlineEnding: LocalizedCopy;
    primaryCta: LocalizedCopy;
    secondaryCta: LocalizedCopy;
    proofPoints: { id: string[]; en: string[] };
  };
  projects: PublicSectionCopy;
  services: PublicSectionCopy & {
    footnote: LocalizedCopy;
    cardCta: LocalizedCopy;
    items: Array<{
      slug: string;
      title: LocalizedCopy;
      audience: LocalizedCopy;
      description: LocalizedCopy;
      points: { id: string[]; en: string[] };
    }>;
  };
  about: {
    eyebrow: LocalizedCopy;
    principles: Array<{ title: LocalizedCopy; description: LocalizedCopy }>;
    contactLink: LocalizedCopy;
  };
  skills: PublicSectionCopy;
  process: PublicSectionCopy & {
    steps: Array<{ title: LocalizedCopy; description: LocalizedCopy }>;
  };
  footer: { text: LocalizedCopy };
  contact: PublicSectionCopy & {
    cardTitle: LocalizedCopy;
    cardBody: LocalizedCopy;
    whatsappCta: LocalizedCopy;
    emailCta: LocalizedCopy;
    briefCta: LocalizedCopy;
  };
  seo: { title: LocalizedCopy; description: LocalizedCopy };
};

export type SocialLinks = {
  instagram_url: string;
  github_url: string;
  linkedin_url: string;
  youtube_url: string;
};

export type SiteSettings = {
  site_name: string;
  owner_name: string;
  job_title: string;
  hero_greeting: string;
  hero_description: string;
  about_title: string;
  about_title_en: string;
  about_description: string;
  location: string;
  contact_email: string;
  whatsapp_number: string;
  hero_description_en: string;
  about_description_en: string;
  profile_image_url: string;
  about_image_url: string;
  contact_image_url: string;
  footer_text: string;
  instagram_url: string;
  github_url: string;
  linkedin_url: string;
  youtube_url: string;
  public_content: PublicContent;
};

export type Skill = {
  id: number;
  name: string;
  category: string;
  icon_key: string | null;
  display_order: number;
};

export type Project = {
  id: number;
  title: string;
  title_en: string;
  slug: string;
  description: string;
  description_en: string;
  category: string;
  category_en: string;
  cover_image: string;
  project_url: string;
  repo_url: string;
  featured: number;
  display_order: number;
};

export type PricePackage = {
  id: number;
  title: string;
  title_en: string;
  slug: string;
  subtitle: string;
  subtitle_en: string;
  price_label: string;
  billing_note: string;
  features: string[];
  features_en: string[];
  featured: number;
  cta_label: string;
  display_order: number;
  is_active: number;
};

export type PortfolioData = {
  settings: SiteSettings;
  skills: Skill[];
  projects: Project[];
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "owner" | "editor";
};
