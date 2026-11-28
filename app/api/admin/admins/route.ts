import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminApiGuard, getCurrentAdmin } from "@/lib/auth";
import { dbExecute, dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type AdminRow = RowDataPacket & { id: number; name: string; email: string; role: "owner" | "editor"; created_at: string };
export async function GET() {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  const current = await getCurrentAdmin();
  if (current?.role !== "owner") return NextResponse.json({ error: "Hanya owner yang dapat mengelola akun admin." }, { status: 403 });
  try {
    const admins = await dbQuery<AdminRow[]>("SELECT id, name, email, role, created_at FROM admins ORDER BY created_at ASC");
    return NextResponse.json({ admins, currentAdminId: current.id });
  } catch { return NextResponse.json({ error: "Gagal memuat daftar admin." }, { status: 500 }); }
}
export async function POST(request: NextRequest) {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  const current = await getCurrentAdmin();
  if (current?.role !== "owner") return NextResponse.json({ error: "Hanya owner yang dapat menambah admin." }, { status: 403 });
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = body.role === "owner" ? "owner" : "editor";
    if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190 || password.length < 12 || password.length > 200) {
      return NextResponse.json({ error: "Nama, email, atau password tidak memenuhi syarat. Password minimal 12 karakter." }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await dbExecute("INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)", [name, email, passwordHash, role]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const duplicate = error && typeof error === "object" && "code" in error && error.code === "ER_DUP_ENTRY";
    return NextResponse.json({ error: duplicate ? "Email tersebut sudah terdaftar." : "Admin gagal dibuat." }, { status: duplicate ? 409 : 500 });
  }
}
