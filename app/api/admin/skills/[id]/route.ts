import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute } from "@/lib/db";
import { isSkillIconKey } from "@/lib/skill-icon-options";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: "ID skill tidak valid." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "Development").trim();
    const displayOrder = Number(body.display_order || 0);
    const hasIconKey = Object.prototype.hasOwnProperty.call(body, "icon_key");
    const iconKey = body.icon_key == null || body.icon_key === "" ? null : String(body.icon_key);

    if (
      !name ||
      name.length > 100 ||
      category.length > 80 ||
      !Number.isInteger(displayOrder) ||
      (hasIconKey && iconKey !== null && !isSkillIconKey(iconKey))
    ) {
      return NextResponse.json({ error: "Data skill tidak valid." }, { status: 400 });
    }

    if (hasIconKey) {
      await dbExecute(
        "UPDATE skills SET name = ?, category = ?, display_order = ?, icon_key = ? WHERE id = ?",
        [name, category.slice(0, 80), displayOrder, iconKey, id],
      );
    } else {
      // Preserve the selected icon when older admin clients omit icon_key.
      await dbExecute(
        "UPDATE skills SET name = ?, category = ?, display_order = ? WHERE id = ?",
        [name, category.slice(0, 80), displayOrder, id],
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Skill gagal diperbarui." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json({ error: "ID skill tidak valid." }, { status: 400 });
  }
  try {
    await dbExecute("DELETE FROM skills WHERE id = ?", [id]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Skill gagal dihapus." }, { status: 500 });
  }
}
