import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute, dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

const allowed = new Set([
  "site_name", "owner_name", "job_title", "hero_greeting", "hero_description", "hero_description_en", "about_title", "about_title_en", "about_description", "about_description_en",
  "education_stat", "experience_stat", "projects_stat", "location", "contact_email", "cv_url", "profile_image_url",
  "about_image_url", "contact_image_url", "footer_text", "instagram_url", "github_url", "linkedin_url", "youtube_url", "whatsapp_number",
]);

type SettingsRow = RowDataPacket & Record<string, string>;

export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const rows = await dbQuery<SettingsRow[]>("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    return NextResponse.json({ settings: rows[0] || null });
  } catch {
    return NextResponse.json({ error: "Tidak dapat membaca pengaturan dari database." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const body = await request.json();
    const entries = Object.entries(body).filter(([key, value]) => allowed.has(key) && typeof value === "string");
    if (!entries.length) return NextResponse.json({ error: "Tidak ada pengaturan yang dapat disimpan." }, { status: 400 });
    const urlKeys = new Set(["cv_url", "profile_image_url", "about_image_url", "contact_image_url", "instagram_url", "github_url", "linkedin_url", "youtube_url"]);
    const values = entries.map(([key, value]) => {
      const text = String(value).trim();
      if (urlKeys.has(key) && text && !(/^https?:\/\//i.test(text) || (text.startsWith("/") && !text.startsWith("//")))) {
        throw new Error(`URL tidak valid pada field ${key}. Gunakan https:// atau path lokal /...`);
      }
      if (key === "contact_email" && text && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) throw new Error("Email kontak tidak valid.");
      if (key === "whatsapp_number" && text && !/^\+?[0-9\s-]{8,24}$/.test(text)) throw new Error("Nomor WhatsApp tidak valid. Gunakan format internasional, misalnya 6281234567890.");
      return text;
    });
    const columns = entries.map(([key]) => `\`${key}\` = ?`).join(", ");
    await dbExecute(`UPDATE site_settings SET ${columns} WHERE id = 1`, values);
    const rows = await dbQuery<SettingsRow[]>("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    return NextResponse.json({ ok: true, settings: rows[0] });
  } catch (error) {
    console.error("Update settings error:", error);
    const inputError = error instanceof Error && (error.message.startsWith("URL") || error.message.startsWith("Email") || error.message.startsWith("Nomor WhatsApp"));
    return NextResponse.json({ error: inputError ? error.message : "Pengaturan gagal disimpan." }, { status: inputError ? 400 : 500 });
  }
}
