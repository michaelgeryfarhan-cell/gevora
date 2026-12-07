import { cache } from "react";
import { dbQuery } from "@/lib/db";
import { defaultPortfolio } from "@/lib/default-data";
import { parsePublicContent } from "@/lib/public-content";
import type { PortfolioData, Project, SiteSettings, Skill } from "@/lib/types";
import type { RowDataPacket } from "mysql2/promise";

type SettingsRow = RowDataPacket & Omit<SiteSettings, "public_content"> & { public_content_json?: string | null };
type SkillRow = RowDataPacket & Skill;
type ProjectRow = RowDataPacket & Project;


export const getPortfolioData = cache(async (): Promise<PortfolioData> => {
  try {
    const [settingsRows, skillsRows, projectRows] = await Promise.all([
      dbQuery<SettingsRow[]>("SELECT * FROM site_settings WHERE id = 1 LIMIT 1"),
      dbQuery<SkillRow[]>("SELECT id, name, category, icon_key, display_order FROM skills ORDER BY display_order ASC, id ASC"),
      dbQuery<ProjectRow[]>("SELECT id, title, title_en, slug, description, description_en, category, category_en, cover_image, project_url, repo_url, featured, display_order FROM projects ORDER BY display_order ASC, id DESC"),
    ]);

    return {
      settings: settingsRows[0] ? { ...defaultPortfolio.settings, ...settingsRows[0], public_content: parsePublicContent(settingsRows[0].public_content_json, settingsRows[0].footer_text) } : defaultPortfolio.settings,
      skills: skillsRows,
      projects: projectRows,
    };
  } catch (error) {
    console.warn("Portfolio memakai data awal karena database belum siap:", error instanceof Error ? error.message : error);
    return defaultPortfolio;
  }
});
