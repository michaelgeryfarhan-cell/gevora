import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };
function clean(body: Record<string, unknown>) {
  const title = String(body.title || "").trim();
  const titleEn = String(body.title_en || "").trim();
  const slug = String(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).trim();
  return {
    title, titleEn, slug, description: String(body.description || "").trim(), descriptionEn: String(body.description_en || "").trim(), category: String(body.category || "Web App").trim().slice(0,80), categoryEn: String(body.category_en || body.category || "Web App").trim().slice(0,80),
    coverImage: String(body.cover_image || "").trim(), projectUrl: String(body.project_url || "").trim(), repoUrl: String(body.repo_url || "").trim(),
    featured: body.featured ? 1 : 0, displayOrder: Number(body.display_order || 0),
  };
}
export async function PUT(request: NextRequest, context: Context) {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
  try {
    const data = clean(await request.json());
    if (!data.title || data.title.length > 160 || !data.slug || !data.description || data.description.length > 5000) return NextResponse.json({ error: "Data proyek tidak lengkap." }, { status: 400 });
    const safeLink = (value: string) => !value || /^https?:\/\//i.test(value) || (value.startsWith("/") && !value.startsWith("//"));
    if (!safeLink(data.coverImage) || !safeLink(data.projectUrl) || !safeLink(data.repoUrl)) return NextResponse.json({ error: "Gunakan URL http(s) atau path lokal yang diawali /." }, { status: 400 });
    await dbExecute("UPDATE projects SET title = ?, title_en = ?, slug = ?, description = ?, description_en = ?, category = ?, category_en = ?, cover_image = ?, project_url = ?, repo_url = ?, featured = ?, display_order = ? WHERE id = ?", [data.title, data.titleEn, data.slug, data.description, data.descriptionEn, data.category, data.categoryEn, data.coverImage, data.projectUrl, data.repoUrl, data.featured, data.displayOrder, id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const duplicate = error && typeof error === "object" && "code" in error && error.code === "ER_DUP_ENTRY";
    return NextResponse.json({ error: duplicate ? "Slug proyek sudah digunakan." : "Proyek gagal diperbarui." }, { status: duplicate ? 409 : 500 });
  }
}
export async function DELETE(_request: NextRequest, context: Context) {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
  try { await dbExecute("DELETE FROM projects WHERE id = ?", [id]); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Proyek gagal dihapus." }, { status: 500 }); }
}
