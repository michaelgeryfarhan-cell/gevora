import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute, dbQuery } from "@/lib/db";
import { normalizePublicContent, parsePublicContent } from "@/lib/public-content";
import type { SiteSettings } from "@/lib/types";
import type { RowDataPacket } from "mysql2/promise";

const allowedStringFields = new Set<keyof Omit<SiteSettings, "public_content">>([
  "site_name", "owner_name", "job_title", "hero_greeting", "hero_description", "hero_description_en",
  "about_title", "about_title_en", "about_description", "about_description_en", "location", "contact_email", "profile_image_url",
  "about_image_url", "contact_image_url", "footer_text", "instagram_url", "github_url", "linkedin_url",
  "youtube_url", "whatsapp_number",
]);

type SettingsDbRow = RowDataPacket & Record<string, string | null | undefined>;

type SettingsResponse = Omit<SiteSettings, "public_content"> & { public_content: SiteSettings["public_content"] };

function toResponse(row: SettingsDbRow | undefined): SettingsResponse | null {
  if (!row) return null;
  const { public_content_json, ...legacyFields } = row;
  return {
    ...legacyFields,
    public_content: parsePublicContent(public_content_json, typeof row.footer_text === "string" ? row.footer_text : null),
  } as SettingsResponse;
}

export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const rows = await dbQuery<SettingsDbRow[]>("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    return NextResponse.json({ settings: toResponse(rows[0]) });
  } catch {
    return NextResponse.json({ error: "Tidak dapat membaca pengaturan dari database." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Format pengaturan tidak valid." }, { status: 400 });
    }

    const record = body as Record<string, unknown>;
    const entries = Object.entries(record).filter(([key, value]) => allowedStringFields.has(key as keyof Omit<SiteSettings, "public_content">) && typeof value === "string");
    const hasPublicContent = Object.prototype.hasOwnProperty.call(record, "public_content");
    const publicContent = hasPublicContent ? normalizePublicContent(record.public_content) : null;

    if (!entries.length && !hasPublicContent) {
      return NextResponse.json({ error: "Tidak ada pengaturan yang dapat disimpan." }, { status: 400 });
    }

    const urlKeys = new Set(["profile_image_url", "about_image_url", "contact_image_url", "instagram_url", "github_url", "linkedin_url", "youtube_url"]);
    const assignments: string[] = [];
    const values: string[] = [];

    for (const [key, value] of entries) {
      const text = String(value).trim();
      if (urlKeys.has(key) && text && !(/^https?:\/\//i.test(text) || (text.startsWith("/") && !text.startsWith("//")))) {
        throw new Error(`URL tidak valid pada field ${key}. Gunakan https:// atau path lokal /...`);
      }
      if (key === "contact_email" && text && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) throw new Error("Email kontak tidak valid.");
      if (key === "whatsapp_number" && text && !/^\+?[0-9\s-]{8,24}$/.test(text)) throw new Error("Nomor WhatsApp tidak valid. Gunakan format internasional, misalnya 6281234567890.");
      assignments.push(`\`${key}\` = ?`);
      values.push(text);
    }

    if (publicContent) {
      assignments.push("`public_content_json` = ?");
      values.push(JSON.stringify(publicContent));
    }

    await dbExecute(`UPDATE site_settings SET ${assignments.join(", ")} WHERE id = 1`, values);
    const rows = await dbQuery<SettingsDbRow[]>("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    return NextResponse.json({ ok: true, settings: toResponse(rows[0]) });
  } catch (error) {
    console.error("Update settings error:", error);
    const message = error instanceof Error ? error.message : "";
    const isInputError = /^(URL|Email|Nomor WhatsApp|Konten publik)/.test(message);
    const missingMigration = /public_content_json|Unknown column/i.test(message);
    return NextResponse.json({
      error: isInputError ? message : missingMigration ? "Jalankan migration 004_public_content_cms.sql di database sebelum menyimpan konten website." : "Pengaturan gagal disimpan.",
    }, { status: isInputError ? 400 : 500 });
  }
}
