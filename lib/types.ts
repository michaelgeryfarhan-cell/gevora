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
  education_stat: string;
  experience_stat: string;
  projects_stat: string;
  location: string;
  contact_email: string;
  whatsapp_number: string;
  hero_description_en: string;
  about_description_en: string;
  cv_url: string;
  profile_image_url: string;
  about_image_url: string;
  contact_image_url: string;
  footer_text: string;
  instagram_url: string;
  github_url: string;
  linkedin_url: string;
  youtube_url: string;
};

export type Skill = {
  id: number;
  name: string;
  category: string;
  proficiency: number;
  color: string;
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
  pricing: PricePackage[];
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "owner" | "editor";
};
