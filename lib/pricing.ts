function cleanText(value: unknown, max: number): string {
  return String(value ?? "").trim().slice(0, max);
}

export function cleanFeatures(value: unknown): string[] {
  const rows = Array.isArray(value)
    ? value
    : String(value ?? "").split(/\r?\n/);

  return rows
    .map((item) => String(item).trim())
    .filter(Boolean)
    .slice(0, 20)
    .map((item) => item.slice(0, 180));
}

export function normalize(body: Record<string, unknown>) {
  const data = {
    title: cleanText(body.title, 120),
    title_en: cleanText(body.title_en, 120),
    slug: cleanText(body.slug, 140).toLowerCase(),
    subtitle: cleanText(body.subtitle, 255),
    subtitle_en: cleanText(body.subtitle_en, 255),
    price_label: cleanText(body.price_label, 100),
    billing_note: cleanText(body.billing_note, 160),
    features: cleanFeatures(body.features),
    features_en: cleanFeatures(body.features_en),
    featured: body.featured ? 1 : 0,
    cta_label: cleanText(body.cta_label, 100) || "Pilih Paket",
    display_order: Number(body.display_order || 0),
    is_active: body.is_active === false || body.is_active === 0 ? 0 : 1,
  };

  if (
    !data.title ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug) ||
    !data.price_label ||
    !data.features.length
  ) {
    throw new Error(
      "Isi nama, slug, harga, dan minimal satu fitur paket."
    );
  }

  if (!Number.isInteger(data.display_order)) {
    throw new Error("Urutan paket harus berupa angka bulat.");
  }

  return data;
}