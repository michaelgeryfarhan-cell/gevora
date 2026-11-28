import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID skill tidak valid." }, { status: 400 });
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "Development").trim();
    const proficiency = Number(body.proficiency);
    const color = String(body.color || "#ff7900").trim();
    const displayOrder = Number(body.display_order || 0);
    if (!name || name.length > 100 || !Number.isInteger(proficiency) || proficiency < 0 || proficiency > 100 || !/^#[0-9a-fA-F]{6}$/.test(color)) return NextResponse.json({ error: "Data skill tidak valid." }, { status: 400 });
    await dbExecute("UPDATE skills SET name = ?, category = ?, proficiency = ?, color = ?, display_order = ? WHERE id = ?", [name, category.slice(0,80), proficiency, color, displayOrder, id]);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Skill gagal diperbarui." }, { status: 500 }); }
}

export async function DELETE(_request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID skill tidak valid." }, { status: 400 });
  try { await dbExecute("DELETE FROM skills WHERE id = ?", [id]); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Skill gagal dihapus." }, { status: 500 }); }
}
