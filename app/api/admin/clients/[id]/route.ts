import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute } from "@/lib/db";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID klien tidak valid." }, { status: 400 });
  try {
    const body = await request.json() as { status?: string; notes?: string };
    const status = body.status;
    if (status !== "active" && status !== "archived") return NextResponse.json({ error: "Status klien tidak valid." }, { status: 400 });
    await dbExecute("UPDATE clients SET status = ?, notes = COALESCE(?, notes) WHERE id = ?", [status, typeof body.notes === "string" ? body.notes.slice(0, 3000) : null, id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal memperbarui klien." }, { status: 500 });
  }
}
