"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import type { Skill } from "@/lib/types";

type FormState = { name: string; category: string; proficiency: string; color: string; display_order: string };
const empty: FormState = { name: "", category: "Frontend", proficiency: "85", color: "#ff7900", display_order: "0" };

export function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [form, setForm] = useState<FormState>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { const r = await fetch("/api/admin/skills", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setSkills(d.skills || []); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat skills."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  function startEdit(skill: Skill) { setEditing(skill.id); setForm({ name: skill.name, category: skill.category, proficiency: String(skill.proficiency), color: skill.color, display_order: String(skill.display_order) }); setNotice(""); }
  function reset() { setEditing(null); setForm(empty); }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const r = await fetch(editing ? `/api/admin/skills/${editing}` : "/api/admin/skills", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, proficiency: Number(form.proficiency), display_order: Number(form.display_order) }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Gagal menyimpan skill.");
      reset(); setNotice("Skill berhasil disimpan."); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan."); }
    finally { setSaving(false); }
  }
  async function remove(id: number) {
    if (!window.confirm("Hapus skill ini dari portfolio?")) return;
    const r = await fetch(`/api/admin/skills/${id}`, { method: "DELETE" }); const d = await r.json();
    if (!r.ok) setError(d.error || "Gagal menghapus skill."); else { setNotice("Skill dihapus."); await load(); if (editing === id) reset(); }
  }

  return (
    <div className="admin-dashboard-grid">
      <form className="admin-panel" onSubmit={save}>
        <h2>{editing ? "Edit skill" : "Add a skill"}</h2><p className="admin-panel-subtitle">Atur nama teknologi, kategori, level, dan urutan tampil.</p>
        <div className="admin-form-grid" style={{ marginTop: 18 }}>
          <div className="admin-field full"><label>Skill name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} placeholder="React" /></div>
          <div className="admin-field"><label>Category</label><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} maxLength={80} placeholder="Frontend" /></div>
          <div className="admin-field"><label>Proficiency (0–100)</label><input type="number" min="0" max="100" value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })} required /></div>
          <div className="admin-field"><label>Accent color</label><input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} style={{ padding: 5, height: 39 }} /></div>
          <div className="admin-field"><label>Display order</label><input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} /></div>
        </div>
        {error ? <p className="admin-error">{error}</p> : null}{notice ? <p className="admin-toast">{notice}</p> : null}
        <div className="admin-form-actions"><button className="admin-btn admin-btn-primary" disabled={saving}>{editing ? <Save size={14} /> : <Plus size={14} />}{saving ? "Saving..." : editing ? "Update skill" : "Add skill"}</button>{editing ? <button type="button" className="admin-btn admin-btn-secondary" onClick={reset}><X size={14} /> Cancel</button> : null}</div>
      </form>
      <section className="admin-panel"><h2>Current skills <span style={{ color: "#98a3b3", fontWeight: 500 }}>({skills.length})</span></h2><p className="admin-panel-subtitle">Items shown on the public Skills section.</p>
        {loading ? <p className="admin-panel-subtitle" style={{ marginTop: 20 }}>Loading...</p> : <div className="admin-list">{skills.map((skill) => <div className="admin-list-item" key={skill.id}><div><strong>{skill.name}</strong><span>{skill.category} · {skill.proficiency}% · order {skill.display_order}</span></div><div className="admin-list-actions"><button className="admin-icon-btn" onClick={() => startEdit(skill)} aria-label="Edit skill"><Pencil size={14} /></button><button className="admin-icon-btn danger" onClick={() => void remove(skill.id)} aria-label="Delete skill"><Trash2 size={14} /></button></div></div>)}</div>}
      </section>
    </div>
  );
}
