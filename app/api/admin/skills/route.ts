import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute, dbQuery } from "@/lib/db";
import { isSkillIconKey } from "@/lib/skill-icon-options";
import type { RowDataPacket } from "mysql2/promise";

type SkillRow = RowDataPacket & {
  id: number;
  name: string;
  category: string;
  icon_key: string | null;
  display_order: number;
};

export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const skills = await dbQuery<SkillRow[]>(
      "SELECT id, name, category, icon_key, display_order FROM skills ORDER BY display_order ASC, id ASC",
    );
    return NextResponse.json({ skills });
  } catch {
    return NextResponse.json({ error: "Gagal memuat skills." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "Development").trim();
    const displayOrder = Number(body.display_order || 0);
    const iconKey = body.icon_key == null || body.icon_key === "" ? null : String(body.icon_key);

    if (
      !name ||
      name.length > 100 ||
      category.length > 80 ||
      !Number.isInteger(displayOrder) ||
      (iconKey !== null && !isSkillIconKey(iconKey))
    ) {
      return NextResponse.json({ error: "Data skill tidak valid." }, { status: 400 });
    }

    // Legacy proficiency/color columns remain for compatibility with existing records.
    const result = await dbExecute(
      "INSERT INTO skills (name, category, proficiency, color, display_order, icon_key) VALUES (?, ?, 0, '#aeb8c7', ?, ?)",
      [name, category.slice(0, 80), displayOrder, iconKey],
    );
    return NextResponse.json({ ok: true, id: result.insertId });
  } catch {
    return NextResponse.json({ error: "Skill gagal ditambahkan." }, { status: 500 });
  }
}
