import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute, dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type SkillRow = RowDataPacket & { id: number; name: string; category: string; proficiency: number; color: string; display_order: number };

export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const skills = await dbQuery<SkillRow[]>("SELECT * FROM skills ORDER BY display_order ASC, id ASC");
    return NextResponse.json({ skills });
  } catch { return NextResponse.json({ error: "Gagal memuat skills." }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "Development").trim();
    const proficiency = Number(body.proficiency);
    const color = String(body.color || "#ff7900").trim();
    const displayOrder = Number(body.display_order || 0);
    if (!name || name.length > 100 || !Number.isInteger(proficiency) || proficiency < 0 || proficiency > 100 || !/^#[0-9a-fA-F]{6}$/.test(color)) {
      return NextResponse.json({ error: "Data skill tidak valid." }, { status: 400 });
    }
    const result = await dbExecute("INSERT INTO skills (name, category, proficiency, color, display_order) VALUES (?, ?, ?, ?, ?)", [name, category.slice(0, 80), proficiency, color, displayOrder]);
    return NextResponse.json({ ok: true, id: result.insertId });
  } catch { return NextResponse.json({ error: "Skill gagal ditambahkan." }, { status: 500 }); }
}
