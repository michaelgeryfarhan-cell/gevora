import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard, getCurrentAdmin } from "@/lib/auth";
import { dbExecute } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };
export async function DELETE(_request: NextRequest, context: Context) {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  const current = await getCurrentAdmin();
  if (current?.role !== "owner") return NextResponse.json({ error: "Hanya owner yang dapat menghapus admin." }, { status: 403 });
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1 || id === current.id) return NextResponse.json({ error: "Akun ini tidak dapat dihapus." }, { status: 400 });
  try { await dbExecute("DELETE FROM admins WHERE id = ?", [id]); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Admin gagal dihapus." }, { status: 500 }); }
}
