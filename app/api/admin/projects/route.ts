import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute, dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type ProjectRow = RowDataPacket & Record<string, unknown>;
function clean(body: Record<string, unknown>) {
  const title = String(body.title || "").trim();
  const titleEn = String(body.title_en || "").trim();
  const slug = String(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).trim();
  const description = String(body.description || "").trim();
  const descriptionEn = String(body.description_en || "").trim();
  const category = String(body.category || "Web App").trim();
  const categoryEn = String(body.category_en || category).trim();
  const coverImage = String(body.cover_image || "").trim();
  const projectUrl = String(body.project_url || "").trim();
  const repoUrl = String(body.repo_url || "").trim();
  const featured = body.featured ? 1 : 0;
  const displayOrder = Number(body.display_order || 0);
  return { title, titleEn, slug, description, descriptionEn, category, categoryEn, coverImage, projectUrl, repoUrl, featured, displayOrder };
}

export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const projects = await dbQuery<ProjectRow[]>("SELECT * FROM projects ORDER BY display_order ASC, id DESC");
    return NextResponse.json({ projects });
  } catch { return NextResponse.json({ error: "Gagal memuat proyek." }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const data = clean(await request.json());
    if (!data.title || data.title.length > 160 || !data.slug || data.slug.length > 180 || !data.description || data.description.length > 5000) return NextResponse.json({ error: "Judul, slug, dan deskripsi wajib diisi." }, { status: 400 });
    const safeLink = (value: string) => !value || /^https?:\/\//i.test(value) || (value.startsWith("/") && !value.startsWith("//"));
    if (!safeLink(data.coverImage) || !safeLink(data.projectUrl) || !safeLink(data.repoUrl)) return NextResponse.json({ error: "Gunakan URL http(s) atau path lokal yang diawali /." }, { status: 400 });
    const result = await dbExecute("INSERT INTO projects (title, title_en, slug, description, description_en, category, category_en, cover_image, project_url, repo_url, featured, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [data.title, data.titleEn, data.slug, data.description, data.descriptionEn, data.category.slice(0,80), data.categoryEn.slice(0,80), data.coverImage, data.projectUrl, data.repoUrl, data.featured, data.displayOrder]);
    return NextResponse.json({ ok: true, id: result.insertId });
  } catch (error) {
    const duplicate = error && typeof error === "object" && "code" in error && error.code === "ER_DUP_ENTRY";
    return NextResponse.json({ error: duplicate ? "Slug proyek sudah digunakan." : "Proyek gagal disimpan." }, { status: duplicate ? 409 : 500 });
  }
}
