"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, ExternalLink, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import type { Project } from "@/lib/types";

type FormState = { title: string; title_en: string; slug: string; description: string; description_en: string; category: string; category_en: string; cover_image: string; project_url: string; repo_url: string; featured: boolean; display_order: string };
const empty: FormState = { title: "", title_en: "", slug: "", description: "", description_en: "", category: "Web App", category_en: "Web App", cover_image: "", project_url: "", repo_url: "", featured: false, display_order: "0" };

export function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<FormState>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { const r = await fetch("/api/admin/projects", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setProjects(d.projects || []); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat proyek."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  function reset() { setEditing(null); setForm(empty); }
  function startEdit(project: Project) { setEditing(project.id); setForm({ title: project.title, title_en: project.title_en || "", slug: project.slug, description: project.description, description_en: project.description_en || "", category: project.category, category_en: project.category_en || project.category, cover_image: project.cover_image, project_url: project.project_url, repo_url: project.repo_url, featured: Boolean(project.featured), display_order: String(project.display_order) }); setNotice(""); }
  function set<K extends keyof FormState>(key: K, value: FormState[K]) { setForm((current) => ({ ...current, [key]: value })); }

  async function upload(file?: File) {
    if (!file) return; setUploading(true); setError("");
    try { const body = new FormData(); body.append("file", file); const r = await fetch("/api/admin/upload", { method: "POST", body }); const d = await r.json(); if (!r.ok) throw new Error(d.error); set("cover_image", d.url); setNotice("Gambar berhasil diunggah. Simpan proyek untuk menerapkan perubahan."); }
    catch (e) { setError(e instanceof Error ? e.message : "Upload gagal."); }
    finally { setUploading(false); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try { const r = await fetch(editing ? `/api/admin/projects/${editing}` : "/api/admin/projects", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, display_order: Number(form.display_order) }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error || "Gagal menyimpan proyek."); reset(); setNotice("Proyek berhasil disimpan."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan."); }
    finally { setSaving(false); }
  }
  async function remove(id: number) {
    if (!window.confirm("Hapus proyek ini dari portfolio?")) return;
    const r = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" }); const d = await r.json();
    if (!r.ok) setError(d.error || "Gagal menghapus proyek."); else { setNotice("Proyek dihapus."); if (editing === id) reset(); await load(); }
  }

  return (
    <div className="admin-dashboard-grid" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
      <form className="admin-panel" onSubmit={save}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}><div><h2>{editing ? "Edit project" : "Add a project"}</h2><p className="admin-panel-subtitle">Lengkapi detail proyek dan tautan demo atau repository.</p></div>{editing ? <button type="button" className="admin-btn admin-btn-secondary" onClick={reset}><X size={14} /> Cancel edit</button> : null}</div>
        <div className="admin-form-grid" style={{ marginTop: 18 }}>
          <div className="admin-field"><label>Project title</label><input value={form.title} onChange={(e) => set("title", e.target.value)} required maxLength={160} placeholder="Portfolio Website" /></div>
          <div className="admin-field"><label>Project title (English)</label><input value={form.title_en} onChange={(e) => set("title_en", e.target.value)} maxLength={160} /></div>
          <div className="admin-field"><label>Slug</label><input value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="portfolio-website (auto from title)" maxLength={180} /></div>
          <div className="admin-field"><label>Category</label><input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="Proyek Personal" maxLength={80} /><span className="admin-field-hint">Gunakan “Proyek Personal” untuk karya latihan / konsep, atau “Proyek Klien” hanya untuk pekerjaan klien nyata.</span></div>
          <div className="admin-field"><label>Category (English)</label><input value={form.category_en} onChange={(e) => set("category_en", e.target.value)} placeholder="Personal Project" maxLength={80} /></div>
          <div className="admin-field"><label>Display order</label><input type="number" value={form.display_order} onChange={(e) => set("display_order", e.target.value)} /></div>
          <div className="admin-field full"><label>Description</label><textarea value={form.description} onChange={(e) => set("description", e.target.value)} required maxLength={5000} placeholder="Describe this project..." /></div>
          <div className="admin-field full"><label>Description (English)</label><textarea value={form.description_en} onChange={(e) => set("description_en", e.target.value)} maxLength={5000} placeholder="Describe this project in English..." /></div>
          <div className="admin-field full"><label>Cover image URL / path</label><input value={form.cover_image} onChange={(e) => set("cover_image", e.target.value)} placeholder="/uploads/project-cover.webp or https://..." /><label className="admin-btn admin-btn-secondary" style={{ width: "fit-content", cursor: "pointer" }}><ArrowUpRight size={13} /> {uploading ? "Uploading..." : "Upload cover image"}<input type="file" hidden accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading} onChange={(e) => void upload(e.target.files?.[0])} /></label></div>
          <div className="admin-field"><label>Live project URL</label><input value={form.project_url} onChange={(e) => set("project_url", e.target.value)} placeholder="https://your-project.com" /></div>
          <div className="admin-field"><label>Repository URL</label><input value={form.repo_url} onChange={(e) => set("repo_url", e.target.value)} placeholder="https://github.com/..." /></div>
          <div className="admin-field"><label>Featured project</label><select value={form.featured ? "yes" : "no"} onChange={(e) => set("featured", e.target.value === "yes")}><option value="no">No</option><option value="yes">Yes</option></select></div>
        </div>
        {error ? <p className="admin-error">{error}</p> : null}{notice ? <p className="admin-toast">{notice}</p> : null}
        <div className="admin-form-actions"><button className="admin-btn admin-btn-primary" disabled={saving || uploading}>{saving ? "Saving..." : editing ? <><Save size={14} /> Update project</> : <><Plus size={14} /> Add project</>}</button></div>
      </form>
      <section className="admin-panel"><h2>Portfolio projects <span style={{ color: "#98a3b3", fontWeight: 500 }}>({projects.length})</span></h2><p className="admin-panel-subtitle">Urutan display mengikuti kolom display order.</p>
        {loading ? <p className="admin-panel-subtitle" style={{ marginTop: 18 }}>Loading projects...</p> : <div className="admin-list">{projects.map((project) => <div className="admin-list-item" key={project.id}><div style={{ minWidth: 0 }}><strong>{project.title} {project.featured ? <span style={{ display: "inline", color: "#e68a22" }}>· Featured</span> : null}</strong><span>{project.category} · {project.slug} · order {project.display_order}</span></div><div className="admin-list-actions"><button className="admin-icon-btn" onClick={() => startEdit(project)} aria-label="Edit project"><Pencil size={14} /></button><button className="admin-icon-btn danger" onClick={() => void remove(project.id)} aria-label="Delete project"><Trash2 size={14} /></button>{project.project_url ? <a className="admin-icon-btn" href={project.project_url} target="_blank" rel="noreferrer" aria-label="Open project"><ExternalLink size={14} /></a> : null}</div></div>)}</div>}
      </section>
    </div>
  );
}
