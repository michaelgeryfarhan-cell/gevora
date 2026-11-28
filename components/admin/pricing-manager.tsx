"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import type { PricePackage } from "@/lib/types";

type FormState = { title: string; title_en: string; slug: string; subtitle: string; subtitle_en: string; price_label: string; billing_note: string; features: string; features_en: string; featured: boolean; cta_label: string; display_order: string; is_active: boolean };
const empty: FormState = { title: "", title_en: "", slug: "", subtitle: "", subtitle_en: "", price_label: "", billing_note: "Sekali bayar", features: "", features_en: "", featured: false, cta_label: "Pilih Paket", display_order: "0", is_active: true };

export function PricingManager() {
  const [packages, setPackages] = useState<PricePackage[]>([]);
  const [form, setForm] = useState<FormState>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { const response = await fetch("/api/admin/pricing", { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setPackages(data.packages || []); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat paket."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  function change<K extends keyof FormState>(key: K, value: FormState[K]) { setForm((current) => ({ ...current, [key]: value })); }
  function reset() { setEditing(null); setForm(empty); }
  function edit(item: PricePackage) { setEditing(item.id); setForm({ title: item.title, title_en: item.title_en, slug: item.slug, subtitle: item.subtitle, subtitle_en: item.subtitle_en, price_label: item.price_label, billing_note: item.billing_note, features: item.features.join("\n"), features_en: item.features_en.join("\n"), featured: Boolean(item.featured), cta_label: item.cta_label, display_order: String(item.display_order), is_active: Boolean(item.is_active) }); setNotice(""); }
  function slugify(value: string) { return value.toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    const payload = { ...form, slug: form.slug || slugify(form.title), features: form.features.split(/\r?\n/).filter(Boolean), features_en: form.features_en.split(/\r?\n/).filter(Boolean), display_order: Number(form.display_order) };
    try { const response = await fetch(editing ? `/api/admin/pricing/${editing}` : "/api/admin/pricing", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Gagal menyimpan paket."); reset(); setNotice("Paket harga berhasil disimpan."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Paket gagal disimpan."); }
    finally { setSaving(false); }
  }
  async function remove(id: number) { if (!window.confirm("Hapus paket harga ini?")) return; const response = await fetch(`/api/admin/pricing/${id}`, { method: "DELETE" }); const data = await response.json(); if (!response.ok) setError(data.error || "Gagal menghapus paket."); else { setNotice("Paket dihapus."); if (editing === id) reset(); await load(); } }

  return (
    <div className="admin-dashboard-grid" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
      <form className="admin-panel" onSubmit={save}>
        <div className="pricing-admin-heading"><div><h2>{editing ? "Edit pricing package" : "Add pricing package"}</h2><p className="admin-panel-subtitle">Paket di sini akan tampil di bagian Harga website publik. Isi versi Indonesia dan English.</p></div>{editing ? <button type="button" className="admin-btn admin-btn-secondary" onClick={reset}><X size={14} /> Cancel</button> : null}</div>
        <div className="admin-form-grid" style={{ marginTop: 18 }}>
          <div className="admin-field"><label>Nama paket (ID)</label><input value={form.title} onChange={(e) => change("title", e.target.value)} required maxLength={120} /></div>
          <div className="admin-field"><label>Package name (EN)</label><input value={form.title_en} onChange={(e) => change("title_en", e.target.value)} maxLength={120} /></div>
          <div className="admin-field"><label>Slug</label><input value={form.slug} onChange={(e) => change("slug", e.target.value)} placeholder="auto dari nama paket" maxLength={140} /></div>
          <div className="admin-field"><label>Harga yang ditampilkan</label><input value={form.price_label} onChange={(e) => change("price_label", e.target.value)} required placeholder="Rp750.000 / Mulai Rp... / Konsultasi" maxLength={100} /></div>
          <div className="admin-field"><label>Deskripsi paket (ID)</label><input value={form.subtitle} onChange={(e) => change("subtitle", e.target.value)} maxLength={255} /></div>
          <div className="admin-field"><label>Package description (EN)</label><input value={form.subtitle_en} onChange={(e) => change("subtitle_en", e.target.value)} maxLength={255} /></div>
          <div className="admin-field"><label>Catatan harga / Price note</label><input value={form.billing_note} onChange={(e) => change("billing_note", e.target.value)} maxLength={160} /></div>
          <div className="admin-field"><label>Teks tombol</label><input value={form.cta_label} onChange={(e) => change("cta_label", e.target.value)} maxLength={100} /></div>
          <div className="admin-field full"><label>Fitur paket — satu fitur per baris (ID)</label><textarea value={form.features} onChange={(e) => change("features", e.target.value)} required placeholder={"1 halaman responsif\nTombol WhatsApp\nSEO dasar"} /></div>
          <div className="admin-field full"><label>Package features — one feature per line (EN)</label><textarea value={form.features_en} onChange={(e) => change("features_en", e.target.value)} placeholder={"1 responsive page\nWhatsApp button\nBasic SEO"} /></div>
          <div className="admin-field"><label>Urutan tampil</label><input type="number" value={form.display_order} onChange={(e) => change("display_order", e.target.value)} /></div>
          <div className="admin-field"><label>Status paket</label><select value={form.is_active ? "active" : "hidden"} onChange={(e) => change("is_active", e.target.value === "active")}><option value="active">Tampilkan</option><option value="hidden">Sembunyikan</option></select></div>
          <div className="admin-field"><label>Highlight paket</label><select value={form.featured ? "yes" : "no"} onChange={(e) => change("featured", e.target.value === "yes")}><option value="no">Normal</option><option value="yes">Paling populer</option></select></div>
        </div>
        {error ? <p className="admin-error">{error}</p> : null}{notice ? <p className="admin-toast">{notice}</p> : null}
        <div className="admin-form-actions"><button className="admin-btn admin-btn-primary" disabled={saving}>{saving ? "Menyimpan..." : editing ? <><Save size={14} /> Simpan perubahan</> : <><Plus size={14} /> Tambah paket</>}</button></div>
      </form>
      <section className="admin-panel"><h2>Paket harga ({packages.length})</h2><p className="admin-panel-subtitle">Gunakan urutan dan status untuk mengatur tampilan di website publik.</p>
        {loading ? <p className="admin-panel-subtitle" style={{ marginTop: 18 }}>Memuat paket...</p> : <div className="admin-list">{packages.map((item) => <div className="admin-list-item" key={item.id}><div style={{ minWidth: 0 }}><strong>{item.title} · {item.price_label}</strong><span>{item.slug} · urutan {item.display_order} · {item.is_active ? "Tampil" : "Disembunyikan"} {item.featured ? "· Populer" : ""}</span></div><div className="admin-list-actions"><button className="admin-icon-btn" onClick={() => edit(item)} aria-label="Edit package"><Pencil size={14} /></button><button className="admin-icon-btn danger" onClick={() => void remove(item.id)} aria-label="Delete package"><Trash2 size={14} /></button></div></div>)}</div>}
      </section>
    </div>
  );
}
