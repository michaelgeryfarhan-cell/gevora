import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute } from "@/lib/db";
import { normalize } from "@/lib/pricing";

type Context = {
  params: Promise<{ id: string }>;
};

// UPDATE PAKET HARGA
export async function PUT(request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;

  const id = Number((await context.params).id);

  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json(
      { error: "ID paket tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const data = normalize(body);

    await dbExecute(
      `UPDATE pricing_packages SET
        title = ?,
        title_en = ?,
        slug = ?,
        subtitle = ?,
        subtitle_en = ?,
        price_label = ?,
        billing_note = ?,
        features = ?,
        features_en = ?,
        featured = ?,
        cta_label = ?,
        display_order = ?,
        is_active = ?
      WHERE id = ?`,
      [
        data.title,
        data.title_en,
        data.slug,
        data.subtitle,
        data.subtitle_en,
        data.price_label,
        data.billing_note,
        JSON.stringify(data.features),
        JSON.stringify(data.features_en),
        data.featured,
        data.cta_label,
        data.display_order,
        data.is_active,
        id,
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    const duplicate =
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY";

    return NextResponse.json(
      {
        error: duplicate
          ? "Slug paket sudah digunakan."
          : error instanceof Error
            ? error.message
            : "Paket gagal diperbarui.",
      },
      { status: duplicate ? 409 : 400 }
    );
  }
}

// DELETE PAKET HARGA
export async function DELETE(
  _request: NextRequest,
  context: Context
) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;

  const id = Number((await context.params).id);

  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json(
      { error: "ID paket tidak valid." },
      { status: 400 }
    );
  }

  try {
    await dbExecute(
      "DELETE FROM pricing_packages WHERE id = ?",
      [id]
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Paket gagal dihapus." },
      { status: 500 }
    );
  }
}