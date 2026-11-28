import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute, dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";
import { cleanFeatures, normalize } from "@/lib/pricing";

type PricingRow = RowDataPacket & {
  id: number;
  title: string;
  title_en: string;
  slug: string;
  subtitle: string;
  subtitle_en: string;
  price_label: string;
  billing_note: string;
  features: string;
  features_en: string;
  featured: number;
  cta_label: string;
  display_order: number;
  is_active: number;
};

function parseJson(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;

  try {
    const packages = await dbQuery<PricingRow[]>(
      "SELECT * FROM pricing_packages ORDER BY display_order ASC, id ASC"
    );

    return NextResponse.json({
      packages: packages.map((item) => ({
        ...item,
        features: cleanFeatures(parseJson(item.features)),
        features_en: cleanFeatures(parseJson(item.features_en)),
      })),
    });
  } catch {
    return NextResponse.json(
      {
        error: "Gagal memuat paket harga. Pastikan migration pricing sudah dijalankan.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const data = normalize(body);

    const result = await dbExecute(
      "INSERT INTO pricing_packages (title, title_en, slug, subtitle, subtitle_en, price_label, billing_note, features, features_en, featured, cta_label, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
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
      ]
    );

    return NextResponse.json({ ok: true, id: result.insertId });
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
            : "Paket gagal ditambahkan.",
      },
      { status: duplicate ? 409 : 400 }
    );
  }
}