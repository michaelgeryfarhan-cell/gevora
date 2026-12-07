"use client";

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { LoaderCircle, Plus, Save, Trash2, UploadCloud } from "lucide-react";
import type { LocalizedCopy, PublicContent, SiteSettings } from "@/lib/types";

type UploadKey = "profile_image_url" | "about_image_url" | "contact_image_url";
type LegacyTextKey = Exclude<keyof SiteSettings, "public_content">;

const identityFields: { key: LegacyTextKey; label: string; area?: boolean; hint?: string }[] = [
  { key: "site_name", label: "Nama brand" },
  { key: "owner_name", label: "Nama yang ditampilkan" },
  { key: "job_title", label: "Jabatan / peran profesional" },
  { key: "hero_greeting", label: "Sapaan sebelum nama" },
  { key: "hero_description", label: "Deskripsi hero (Indonesia)", area: true },
  { key: "hero_description_en", label: "Hero description (English)", area: true },
  { key: "about_title", label: "Judul About (Indonesia)" },
  { key: "about_title_en", label: "About title (English)" },
  { key: "about_description", label: "Deskripsi About (Indonesia)", area: true },
  { key: "about_description_en", label: "About description (English)", area: true },
  { key: "location", label: "Lokasi" },
  { key: "contact_email", label: "Email kontak" },
  { key: "whatsapp_number", label: "Nomor WhatsApp", hint: "Format internasional, contoh 6281234567890. Isi angka saja bila memungkinkan." },
];

const fontOptions = [
  { value: "inter", label: "Inter (default GEVORA)" },
  { value: "system", label: "System UI" },
  { value: "arial", label: "Arial" },
  { value: "georgia", label: "Georgia (serif)" },
] as const;

function splitLines(value: string) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(0, 8);
}

function LocaleEditor({
  label,
  value,
  onChange,
  multiline = false,
  hint,
}: {
  label: string;
  value: LocalizedCopy;
  onChange: (locale: "id" | "en", next: string) => void;
  multiline?: boolean;
  hint?: string;
}) {
  const inputId = useId();
  const Control = multiline ? "textarea" : "input";
  return (
    <div className="admin-field full">
      <label>{label}</label>
      <div className="admin-form-grid">
        <div className="admin-field">
          <label htmlFor={`${inputId}-id`}>Indonesia</label>
          <Control id={`${inputId}-id`} value={value.id} onChange={(event) => onChange("id", event.target.value)} />
        </div>
        <div className="admin-field">
          <label htmlFor={`${inputId}-en`}>English</label>
          <Control id={`${inputId}-en`} value={value.en} onChange={(event) => onChange("en", event.target.value)} />
        </div>
      </div>
      {hint ? <span className="admin-field-hint">{hint}</span> : null}
    </div>
  );
}

function LinesEditor({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: { id: string[]; en: string[] };
  onChange: (locale: "id" | "en", next: string[]) => void;
  hint?: string;
}) {
  return (
    <div className="admin-field full">
      <label>{label}</label>
      <div className="admin-form-grid">
        <div className="admin-field">
          <label>Indonesia · satu item per baris</label>
          <textarea value={value.id.join("\n")} onChange={(event) => onChange("id", splitLines(event.target.value))} />
        </div>
        <div className="admin-field">
          <label>English · one item per line</label>
          <textarea value={value.en.join("\n")} onChange={(event) => onChange("en", splitLines(event.target.value))} />
        </div>
      </div>
      {hint ? <span className="admin-field-hint">{hint}</span> : null}
    </div>
  );
}

function ContentGroup({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="admin-panel" style={{ marginTop: 16 }}>
      <h2>{title}</h2>
      {description ? <p className="admin-panel-subtitle">{description}</p> : null}
      <div className="admin-form-grid" style={{ marginTop: 18 }}>{children}</div>
    </section>
  );
}

export function SettingsEditor() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<UploadKey | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/settings", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.settings) throw new Error(data.error || "Pengaturan belum tersedia. Pastikan migration CMS sudah dijalankan.");
      setSettings(data.settings);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal memuat pengaturan."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  function change(key: LegacyTextKey, value: string) {
    setSettings((current) => current ? { ...current, [key]: value } : current);
  }

  function updatePublic(mutator: (current: PublicContent) => PublicContent) {
    setSettings((current) => current ? { ...current, public_content: mutator(current.public_content) } : current);
  }

  function updateLocaleCopy(
    section: "hero" | "projects" | "services" | "about" | "skills" | "process" | "contact" | "seo",
    field: string,
    locale: "id" | "en",
    value: string,
  ) {
    updatePublic((current) => {
      const target = current[section] as unknown as Record<string, unknown>;
      const existing = target[field] as LocalizedCopy;
      return {
        ...current,
        [section]: { ...target, [field]: { ...existing, [locale]: value } },
      } as PublicContent;
    });
  }

  function updateService(index: number, patch: Partial<PublicContent["services"]["items"][number]>) {
    updatePublic((current) => ({
      ...current,
      services: {
        ...current.services,
        items: current.services.items.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item),
      },
    }));
  }

  function updateServiceCopy(index: number, field: "title" | "audience" | "description", locale: "id" | "en", value: string) {
    const item = settings?.public_content.services.items[index];
    if (!item) return;
    updateService(index, { [field]: { ...item[field], [locale]: value } });
  }

  function updateServicePoints(index: number, locale: "id" | "en", value: string[]) {
    const item = settings?.public_content.services.items[index];
    if (!item) return;
    updateService(index, { points: { ...item.points, [locale]: value } });
  }

  function addService() {
    updatePublic((current) => {
      const items = current.services.items;
      if (items.length >= 8) return current;
      const used = new Set(items.map((item) => item.slug));
      let suffix = items.length + 1;
      while (used.has(`service-${suffix}`)) suffix += 1;
      return {
        ...current,
        services: {
          ...current.services,
          items: [...items, {
            slug: `service-${suffix}`,
            title: { id: "Layanan baru", en: "New service" },
            audience: { id: "Untuk kebutuhan bisnis", en: "For business needs" },
            description: { id: "Jelaskan layanan dan hasil yang akan diterima klien.", en: "Describe the service and what the client will receive." },
            points: { id: [], en: [] },
          }],
        },
      };
    });
  }

  function removeService(index: number) {
    updatePublic((current) => ({
      ...current,
      services: { ...current.services, items: current.services.items.filter((_, itemIndex) => itemIndex !== index) },
    }));
  }

  function updatePrinciple(index: number, field: "title" | "description", locale: "id" | "en", value: string) {
    updatePublic((current) => ({
      ...current,
      about: {
        ...current.about,
        principles: current.about.principles.map((item, itemIndex) => itemIndex === index
          ? { ...item, [field]: { ...item[field], [locale]: value } }
          : item),
      },
    }));
  }

  function addPrinciple() {
    updatePublic((current) => current.about.principles.length >= 8 ? current : ({
      ...current,
      about: {
        ...current.about,
        principles: [...current.about.principles, {
          title: { id: "Prinsip baru", en: "New principle" },
          description: { id: "Jelaskan prinsip kerja ini.", en: "Describe this working principle." },
        }],
      },
    }));
  }

  function removePrinciple(index: number) {
    updatePublic((current) => ({
      ...current,
      about: { ...current.about, principles: current.about.principles.filter((_, itemIndex) => itemIndex !== index) },
    }));
  }

  function updateStep(index: number, field: "title" | "description", locale: "id" | "en", value: string) {
    updatePublic((current) => ({
      ...current,
      process: {
        ...current.process,
        steps: current.process.steps.map((item, itemIndex) => itemIndex === index
          ? { ...item, [field]: { ...item[field], [locale]: value } }
          : item),
      },
    }));
  }

  function addStep() {
    updatePublic((current) => current.process.steps.length >= 8 ? current : ({
      ...current,
      process: {
        ...current.process,
        steps: [...current.process.steps, {
          title: { id: "Tahap baru", en: "New step" },
          description: { id: "Jelaskan apa yang dilakukan pada tahap ini.", en: "Describe what happens in this step." },
        }],
      },
    }));
  }

  function removeStep(index: number) {
    updatePublic((current) => ({
      ...current,
      process: { ...current.process, steps: current.process.steps.filter((_, itemIndex) => itemIndex !== index) },
    }));
  }

  async function uploadImage(key: UploadKey, file?: File) {
    if (!file || !settings) return;
    setUploading(key); setError(""); setNotice("");
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload gagal.");
      change(key, data.url);
      setNotice("Gambar berhasil diunggah. Simpan pengaturan agar perubahan aktif.");
    } catch (err) { setError(err instanceof Error ? err.message : "Upload gagal."); }
    finally { setUploading(null); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!settings) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan pengaturan.");
      setSettings(data.settings); setNotice("Konten website berhasil disimpan.");
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="admin-panel">Memuat pengaturan website...</div>;
  if (!settings) return <div className="admin-panel"><p className="admin-error">{error || "Pengaturan tidak tersedia."}</p><button className="admin-btn admin-btn-secondary" onClick={() => void load()}>Coba lagi</button></div>;

  const content = settings.public_content;

  return (
    <form onSubmit={save}>
      <ContentGroup title="Identitas website" description="Informasi dasar yang tampil pada Hero, About, Contact, dan Footer.">
        {identityFields.map((field) => (
          <div className={`admin-field ${field.area ? "full" : ""}`} key={field.key}>
            <label htmlFor={String(field.key)}>{field.label}</label>
            {field.area ? <textarea id={String(field.key)} value={String(settings[field.key] ?? "")} onChange={(event) => change(field.key, event.target.value)} /> : <input id={String(field.key)} value={String(settings[field.key] ?? "")} onChange={(event) => change(field.key, event.target.value)} />}
            {field.hint ? <span className="admin-field-hint">{field.hint}</span> : null}
          </div>
        ))}
      </ContentGroup>

      <ContentGroup title="Hero dan tombol utama" description="Atur headline, kalimat pendukung, tombol, dan poin singkat di bagian pertama website.">
        <LocaleEditor label="Eyebrow / label kecil" value={content.hero.eyebrow} onChange={(locale, value) => updateLocaleCopy("hero", "eyebrow", locale, value)} />
        <LocaleEditor label="Headline — baris utama" value={content.hero.headlineLead} onChange={(locale, value) => updateLocaleCopy("hero", "headlineLead", locale, value)} />
        <LocaleEditor label="Headline — kata yang diberi aksen warna" value={content.hero.headlineAccent} onChange={(locale, value) => updateLocaleCopy("hero", "headlineAccent", locale, value)} />
        <LocaleEditor label="Headline — baris penutup" value={content.hero.headlineEnding} onChange={(locale, value) => updateLocaleCopy("hero", "headlineEnding", locale, value)} />
        <LocaleEditor label="Tombol utama (Hero dan Header)" value={content.hero.primaryCta} onChange={(locale, value) => updateLocaleCopy("hero", "primaryCta", locale, value)} />
        <LocaleEditor label="Tombol kedua" value={content.hero.secondaryCta} onChange={(locale, value) => updateLocaleCopy("hero", "secondaryCta", locale, value)} />
        <LinesEditor label="Poin pendukung Hero" value={content.hero.proofPoints} onChange={(locale, value) => updatePublic((current) => ({ ...current, hero: { ...current.hero, proofPoints: { ...current.hero.proofPoints, [locale]: value } } }))} hint="Satu poin per baris. Kosongkan baris bila tidak ingin menampilkannya." />
      </ContentGroup>

      <ContentGroup title="Judul dan deskripsi setiap section" description="Perubahan berlaku pada halaman publik dalam Bahasa Indonesia dan English.">
        {(["projects", "services", "skills", "process", "contact"] as const).map((section) => (
          <div className="admin-field full" key={section}>
            <h3 style={{ margin: "8px 0 0", color: "#263852", fontSize: 13 }}>{({ projects: "Portfolio / Projects", services: "Services", skills: "Skills / Technology", process: "Work Process", contact: "Contact" })[section]}</h3>
            <div className="admin-form-grid" style={{ marginTop: 10 }}>
              <LocaleEditor label="Eyebrow" value={content[section].eyebrow} onChange={(locale, value) => updateLocaleCopy(section, "eyebrow", locale, value)} />
              <LocaleEditor label="Judul section" value={content[section].title} onChange={(locale, value) => updateLocaleCopy(section, "title", locale, value)} />
              <LocaleEditor label="Deskripsi section" value={content[section].description} onChange={(locale, value) => updateLocaleCopy(section, "description", locale, value)} multiline />
            </div>
          </div>
        ))}
      </ContentGroup>

      <ContentGroup title="Layanan yang ditawarkan" description="Kartu layanan di halaman publik. Ubah judul, sasaran, deskripsi, dan deliverables di sini.">
        <LocaleEditor label="Teks tombol kartu layanan" value={content.services.cardCta} onChange={(locale, value) => updateLocaleCopy("services", "cardCta", locale, value)} />
        <LocaleEditor label="Catatan di bawah kartu layanan" value={content.services.footnote} onChange={(locale, value) => updateLocaleCopy("services", "footnote", locale, value)} multiline />
        <div className="admin-field full" style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="button" className="admin-btn admin-btn-secondary" onClick={addService} disabled={content.services.items.length >= 8}><Plus size={14} /> Tambah layanan</button>
        </div>
        {content.services.items.map((service, index) => (
          <div className="admin-field full" key={`${service.slug}-${index}`} style={{ borderTop: "1px solid #edf0f4", paddingTop: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <h3 style={{ margin: 0, color: "#263852", fontSize: 13 }}>Layanan {String(index + 1).padStart(2, "0")}</h3>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => removeService(index)}><Trash2 size={14} /> Hapus</button>
            </div>
            <div className="admin-form-grid" style={{ marginTop: 10 }}>
              <div className="admin-field"><label>Slug untuk project brief</label><input value={service.slug} onChange={(event) => updateService(index, { slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").slice(0, 120) })} /></div>
              <LocaleEditor label="Nama layanan" value={service.title} onChange={(locale, value) => updateServiceCopy(index, "title", locale, value)} />
              <LocaleEditor label="Ditujukan untuk" value={service.audience} onChange={(locale, value) => updateServiceCopy(index, "audience", locale, value)} />
              <LocaleEditor label="Deskripsi layanan" value={service.description} onChange={(locale, value) => updateServiceCopy(index, "description", locale, value)} multiline />
              <LinesEditor label="Hasil kerja / deliverables" value={service.points} onChange={(locale, value) => updateServicePoints(index, locale, value)} />
            </div>
          </div>
        ))}
      </ContentGroup>

      <ContentGroup title="About dan cara bekerja" description="Judul dan deskripsi About ada pada grup Identitas. Atur label section, prinsip kerja, dan tautan brief di sini.">
        <LocaleEditor label="Eyebrow About" value={content.about.eyebrow} onChange={(locale, value) => updateLocaleCopy("about", "eyebrow", locale, value)} />
        <LocaleEditor label="Teks tautan konsultasi About" value={content.about.contactLink} onChange={(locale, value) => updateLocaleCopy("about", "contactLink", locale, value)} />
        <div className="admin-field full" style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="button" className="admin-btn admin-btn-secondary" onClick={addPrinciple} disabled={content.about.principles.length >= 8}><Plus size={14} /> Tambah prinsip</button>
        </div>
        {content.about.principles.map((principle, index) => (
          <div className="admin-field full" key={index} style={{ borderTop: "1px solid #edf0f4", paddingTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <h3 style={{ margin: 0, color: "#263852", fontSize: 13 }}>Prinsip {index + 1}</h3>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => removePrinciple(index)}><Trash2 size={14} /> Hapus</button>
            </div>
            <div className="admin-form-grid" style={{ marginTop: 10 }}>
              <LocaleEditor label="Judul prinsip" value={principle.title} onChange={(locale, value) => updatePrinciple(index, "title", locale, value)} />
              <LocaleEditor label="Deskripsi prinsip" value={principle.description} onChange={(locale, value) => updatePrinciple(index, "description", locale, value)} multiline />
            </div>
          </div>
        ))}
      </ContentGroup>

      <ContentGroup title="Tahapan proses kerja" description="Atur tahapan yang ditampilkan pada section Work Process. Maksimal 8 tahap.">
        <div className="admin-field full" style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="button" className="admin-btn admin-btn-secondary" onClick={addStep} disabled={content.process.steps.length >= 8}><Plus size={14} /> Tambah tahap</button>
        </div>
        {content.process.steps.map((step, index) => (
          <div className="admin-field full" key={index} style={{ borderTop: "1px solid #edf0f4", paddingTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <h3 style={{ margin: 0, color: "#263852", fontSize: 13 }}>Tahap {String(index + 1).padStart(2, "0")}</h3>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => removeStep(index)}><Trash2 size={14} /> Hapus</button>
            </div>
            <div className="admin-form-grid" style={{ marginTop: 10 }}>
              <LocaleEditor label="Judul tahap" value={step.title} onChange={(locale, value) => updateStep(index, "title", locale, value)} />
              <LocaleEditor label="Deskripsi tahap" value={step.description} onChange={(locale, value) => updateStep(index, "description", locale, value)} multiline />
            </div>
          </div>
        ))}
      </ContentGroup>

      <ContentGroup title="Footer website" description="Teks pendek di bagian bawah website. Tersedia dalam Bahasa Indonesia dan English.">
        <LocaleEditor label="Teks footer" value={content.footer.text} onChange={(locale, value) => updatePublic((current) => ({ ...current, footer: { text: { ...current.footer.text, [locale]: value } } }))} multiline />
      </ContentGroup>

      <ContentGroup title="Kontak dan SEO" description="Atur isi kartu kontak serta judul dan deskripsi yang dibaca mesin pencari.">
        <LocaleEditor label="Judul kartu kontak" value={content.contact.cardTitle} onChange={(locale, value) => updateLocaleCopy("contact", "cardTitle", locale, value)} />
        <LocaleEditor label="Deskripsi kartu kontak" value={content.contact.cardBody} onChange={(locale, value) => updateLocaleCopy("contact", "cardBody", locale, value)} multiline />
        <LocaleEditor label="Tombol WhatsApp" value={content.contact.whatsappCta} onChange={(locale, value) => updateLocaleCopy("contact", "whatsappCta", locale, value)} />
        <LocaleEditor label="Tombol email" value={content.contact.emailCta} onChange={(locale, value) => updateLocaleCopy("contact", "emailCta", locale, value)} />
        <LocaleEditor label="Tombol project brief" value={content.contact.briefCta} onChange={(locale, value) => updateLocaleCopy("contact", "briefCta", locale, value)} />
        <LocaleEditor label="SEO title" value={content.seo.title} onChange={(locale, value) => updateLocaleCopy("seo", "title", locale, value)} />
        <LocaleEditor label="SEO description" value={content.seo.description} onChange={(locale, value) => updateLocaleCopy("seo", "description", locale, value)} multiline />
      </ContentGroup>

      <ContentGroup title="Tipografi" description="Pilih keluarga font yang tersedia pada perangkat pengunjung. Pilihan dibatasi ke preset aman agar tampilan tidak rusak.">
        <div className="admin-field"><label>Font heading</label><select value={content.typography.headingFont} onChange={(event) => updatePublic((current) => ({ ...current, typography: { ...current.typography, headingFont: event.target.value as PublicContent["typography"]["headingFont"] } }))}>{fontOptions.map((font) => <option key={font.value} value={font.value}>{font.label}</option>)}</select></div>
        <div className="admin-field"><label>Font body</label><select value={content.typography.bodyFont} onChange={(event) => updatePublic((current) => ({ ...current, typography: { ...current.typography, bodyFont: event.target.value as PublicContent["typography"]["bodyFont"] } }))}>{fontOptions.map((font) => <option key={font.value} value={font.value}>{font.label}</option>)}</select></div>
      </ContentGroup>

      <ContentGroup title="Gambar website" description="Gambar yang digunakan oleh Hero, About, dan Contact. Upload dibatasi 5 MB per file.">
        {([
          ["profile_image_url", "Profile / Hero image"],
          ["about_image_url", "About section image"],
          ["contact_image_url", "Contact section image"],
        ] as const).map(([key, label]) => (
          <div className="admin-field" key={key}>
            <label htmlFor={key}>{label}</label>
            <input id={key} value={settings[key]} onChange={(event) => change(key, event.target.value)} placeholder="/uploads/image.webp atau URL gambar" />
            <label className="admin-btn admin-btn-secondary" style={{ width: "fit-content", cursor: "pointer" }}>
              <UploadCloud size={14} /> {uploading === key ? "Uploading..." : "Upload image"}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden disabled={uploading !== null} onChange={(event) => void uploadImage(key, event.target.files?.[0])} />
            </label>
          </div>
        ))}
      </ContentGroup>

      <ContentGroup title="Profil sosial" description="Isi hanya profil yang benar-benar aktif dan ingin ditampilkan di Footer.">
        {(["instagram_url", "github_url", "linkedin_url", "youtube_url"] as const).map((key) => (
          <div className="admin-field" key={key}>
            <label htmlFor={key}>{key.replace("_url", "").replace(/^[a-z]/, (letter) => letter.toUpperCase())} URL</label>
            <input id={key} value={settings[key]} onChange={(event) => change(key, event.target.value)} placeholder="https://..." />
          </div>
        ))}
      </ContentGroup>

      {error ? <p className="admin-error" style={{ marginTop: 14 }}>{error}</p> : null}
      {notice ? <p className="admin-toast" style={{ marginTop: 14 }}>{notice}</p> : null}
      <div className="admin-form-actions" style={{ position: "sticky", bottom: 12, zIndex: 4, padding: 12, borderRadius: 12, background: "rgba(255,255,255,.96)", border: "1px solid #e6ebf2", boxShadow: "0 8px 26px rgba(24,42,68,.12)" }}>
        <button className="admin-btn admin-btn-primary" type="submit" disabled={saving || uploading !== null}>
          {saving ? <LoaderCircle className="spin" size={14} /> : <Save size={14} />}
          {saving ? "Menyimpan..." : "Simpan seluruh konten website"}
        </button>
        <span className="admin-field-hint">Seluruh konten ID/EN dan tipografi disimpan dalam satu dokumen konten pada site_settings.</span>
      </div>
    </form>
  );
}
