import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: NextRequest, context: Context) {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID pesan tidak valid." }, { status: 400 });
  const body = await request.json();
  const status = String(body.status || "");
  if (!["unread", "read", "replied"].includes(status)) return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  try { await dbExecute("UPDATE messages SET status = ? WHERE id = ?", [status, id]); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Status pesan gagal diubah." }, { status: 500 }); }
}
export async function DELETE(_request: NextRequest, context: Context) {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID pesan tidak valid." }, { status: 400 });
  try { await dbExecute("DELETE FROM messages WHERE id = ?", [id]); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Pesan gagal dihapus." }, { status: 500 }); }
}
