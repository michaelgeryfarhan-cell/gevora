import { cache } from "react";
import { dbQuery } from "@/lib/db";
import { defaultPortfolio } from "@/lib/default-data";
import type { PortfolioData, PricePackage, Project, SiteSettings, Skill } from "@/lib/types";
import type { RowDataPacket } from "mysql2/promise";

type SettingsRow = RowDataPacket & SiteSettings;
type SkillRow = RowDataPacket & Skill;
type ProjectRow = RowDataPacket & Project;
type PricePackageRow = RowDataPacket & Omit<PricePackage, "features" | "features_en"> & { features: string | string[]; features_en: string | string[] };

function parseFeatures(value: string | string[] | null | undefined): string[] {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.map(String) : []; } catch { return []; }
}

export const getPortfolioData = cache(async (): Promise<PortfolioData> => {
  try {
    const [settingsRows, skillsRows, projectRows, pricingRows] = await Promise.all([
      dbQuery<SettingsRow[]>("SELECT * FROM site_settings WHERE id = 1 LIMIT 1"),
      dbQuery<SkillRow[]>("SELECT id, name, category, proficiency, color, display_order FROM skills ORDER BY display_order ASC, id ASC"),
      dbQuery<ProjectRow[]>("SELECT id, title, title_en, slug, description, description_en, category, category_en, cover_image, project_url, repo_url, featured, display_order FROM projects ORDER BY display_order ASC, id DESC"),
      dbQuery<PricePackageRow[]>("SELECT id, title, title_en, slug, subtitle, subtitle_en, price_label, billing_note, features, features_en, featured, cta_label, display_order, is_active FROM pricing_packages WHERE is_active = 1 ORDER BY display_order ASC, id ASC"),
    ]);

    return {
      settings: settingsRows[0] ? { ...defaultPortfolio.settings, ...settingsRows[0] } : defaultPortfolio.settings,
      skills: skillsRows,
      projects: projectRows,
      pricing: pricingRows.map((item) => ({ ...item, features: parseFeatures(item.features), features_en: parseFeatures(item.features_en) })),
    };
  } catch (error) {
    console.warn("Portfolio memakai data awal karena database belum siap:", error instanceof Error ? error.message : error);
    return defaultPortfolio;
  }
});
