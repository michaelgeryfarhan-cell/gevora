"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, LoaderCircle, Save, UploadCloud } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

type UploadKey = "profile_image_url" | "about_image_url" | "contact_image_url";
const textFields: { key: keyof SiteSettings; label: string; area?: boolean; hint?: string }[] = [
  { key: "site_name", label: "Site name / brand" },
  { key: "owner_name", label: "Display name" },
  { key: "job_title", label: "Professional title" },
  { key: "hero_greeting", label: "Hero greeting" },
  { key: "hero_description", label: "Hero description (Indonesia)", area: true },
  { key: "hero_description_en", label: "Hero description (English)", area: true },
  { key: "about_title", label: "About heading (Indonesia)" },
  { key: "about_title_en", label: "About heading (English)" },
  { key: "about_description", label: "About description (Indonesia)", area: true },
  { key: "about_description_en", label: "About description (English)", area: true },
  { key: "education_stat", label: "Education stat" },
  { key: "experience_stat", label: "Years experience stat" },
  { key: "projects_stat", label: "Projects completed stat" },
  { key: "location", label: "Location" },
  { key: "contact_email", label: "Contact email" },
  { key: "whatsapp_number", label: "WhatsApp number (international format)", hint: "Contoh Indonesia: 6281234567890. Isi angka saja, tanpa +, spasi, atau tanda hubung." },
  { key: "cv_url", label: "CV / resume URL", hint: "Gunakan URL PDF atau path file, misalnya /uploads/cv.pdf." },
  { key: "footer_text", label: "Footer text" },
  { key: "instagram_url", label: "Instagram URL" },
  { key: "github_url", label: "GitHub URL" },
  { key: "linkedin_url", label: "LinkedIn URL" },
  { key: "youtube_url", label: "YouTube URL" },
];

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
      if (!response.ok || !data.settings) throw new Error(data.error || "Pengaturan belum tersedia. Pastikan schema MySQL sudah dijalankan.");
      setSettings(data.settings);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal memuat pengaturan."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  function change(key: keyof SiteSettings, value: string) {
    setSettings((current) => current ? { ...current, [key]: value } : current);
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
      setSettings(data.settings); setNotice("Pengaturan berhasil disimpan.");
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="admin-panel">Memuat pengaturan...</div>;
  if (!settings) return <div className="admin-panel"><p className="admin-error">{error || "Pengaturan tidak tersedia."}</p><button className="admin-btn admin-btn-secondary" onClick={() => void load()}>Coba lagi</button></div>;

  return (
    <form className="admin-panel" onSubmit={save}>
      <h2>Public website content</h2><p className="admin-panel-subtitle">Semua perubahan di bagian ini akan tampil di halaman portfolio publik.</p>
      <div className="admin-form-grid" style={{ marginTop: 20 }}>
        {textFields.map((field) => (
          <div className={`admin-field ${field.area ? "full" : ""}`} key={field.key}>
            <label htmlFor={field.key}>{field.label}</label>
            {field.area ? <textarea id={field.key} value={settings[field.key]} onChange={(e) => change(field.key, e.target.value)} /> : <input id={field.key} value={settings[field.key]} onChange={(e) => change(field.key, e.target.value)} />}
            {field.hint ? <span className="admin-field-hint">{field.hint}</span> : null}
          </div>
        ))}
        <div className="admin-field full"><label>Profile / hero image</label><input value={settings.profile_image_url} onChange={(e) => change("profile_image_url", e.target.value)} placeholder="/images/profile.png atau URL gambar" /><label className="admin-btn admin-btn-secondary" style={{ width: "fit-content", cursor: "pointer" }}><UploadCloud size={14} /> {uploading === "profile_image_url" ? "Uploading..." : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden disabled={uploading !== null} onChange={(e) => void uploadImage("profile_image_url", e.target.files?.[0])} /></label></div>
        <div className="admin-field"><label>About section image</label><input value={settings.about_image_url} onChange={(e) => change("about_image_url", e.target.value)} placeholder="/images/profile.png" /><label className="admin-btn admin-btn-secondary" style={{ width: "fit-content", cursor: "pointer" }}><UploadCloud size={14} /> {uploading === "about_image_url" ? "Uploading..." : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden disabled={uploading !== null} onChange={(e) => void uploadImage("about_image_url", e.target.files?.[0])} /></label></div>
        <div className="admin-field"><label>Contact section image</label><input value={settings.contact_image_url} onChange={(e) => change("contact_image_url", e.target.value)} placeholder="/images/profile.png" /><label className="admin-btn admin-btn-secondary" style={{ width: "fit-content", cursor: "pointer" }}><UploadCloud size={14} /> {uploading === "contact_image_url" ? "Uploading..." : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden disabled={uploading !== null} onChange={(e) => void uploadImage("contact_image_url", e.target.files?.[0])} /></label></div>
      </div>
      {error ? <p className="admin-error" style={{ marginTop: 14 }}>{error}</p> : null}
      {notice ? <p className="admin-toast" style={{ marginTop: 14 }}>{notice}</p> : null}
      <div className="admin-form-actions"><button className="admin-btn admin-btn-primary" type="submit" disabled={saving || uploading !== null}>{saving ? <LoaderCircle className="spin" size={14} /> : <Save size={14} />} {saving ? "Saving..." : "Save all settings"}</button><span className="admin-field-hint">Upload gambar dibatasi 5 MB. File disimpan pada folder public/uploads.</span></div>
    </form>
  );
}
