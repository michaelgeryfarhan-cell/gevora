"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, ShieldCheck, Trash2, UserPlus } from "lucide-react";

type Admin = { id: number; name: string; email: string; role: "owner" | "editor"; created_at: string };
export function AdminsManager() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [currentAdminId, setCurrentAdminId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "editor" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { const r = await fetch("/api/admin/admins", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setAdmins(d.admins || []); setCurrentAdminId(d.currentAdminId); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat akun admin."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try { const r = await fetch("/api/admin/admins", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setForm({ name: "", email: "", password: "", role: "editor" }); setNotice("Admin berhasil ditambahkan."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal menambahkan admin."); }
    finally { setSaving(false); }
  }
  async function remove(admin: Admin) {
    if (!window.confirm(`Hapus akses admin ${admin.email}?`)) return;
    const r = await fetch(`/api/admin/admins/${admin.id}`, { method: "DELETE" }); const d = await r.json(); if (!r.ok) setError(d.error || "Gagal menghapus admin."); else { setNotice("Akun admin dihapus."); await load(); }
  }

  return (
    <div className="admin-dashboard-grid">
      <form className="admin-panel" onSubmit={add}>
        <h2>Add admin account</h2><p className="admin-panel-subtitle">Buat akun editor tambahan untuk membantu mengelola portfolio.</p>
        <div className="admin-form-grid" style={{ marginTop: 18 }}>
          <div className="admin-field full"><label>Full name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} maxLength={120} /></div>
          <div className="admin-field full"><label>Email address</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={190} /></div>
          <div className="admin-field full"><label>Temporary password (min. 12 characters)</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={12} maxLength={200} autoComplete="new-password" /></div>
          <div className="admin-field full"><label>Role</label><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="editor">Editor — content management</option><option value="owner">Owner — full admin access</option></select></div>
        </div>
        {error ? <p className="admin-error">{error}</p> : null}{notice ? <p className="admin-toast">{notice}</p> : null}
        <div className="admin-form-actions"><button className="admin-btn admin-btn-primary" disabled={saving}><UserPlus size={14} /> {saving ? "Creating..." : "Create admin"}</button></div>
      </form>
      <section className="admin-panel"><h2>Admin accounts</h2><p className="admin-panel-subtitle">Only owner accounts can manage admin access.</p>
        {loading ? <p className="admin-panel-subtitle" style={{ marginTop: 20 }}>Loading...</p> : <div className="admin-list">{admins.map((admin) => <div className="admin-list-item" key={admin.id}><div><strong>{admin.name}{admin.id === currentAdminId ? " (You)" : ""}</strong><span>{admin.email} · {admin.role}</span></div><div className="admin-list-actions"><span className="status-pill" style={{ background: admin.role === "owner" ? "#fff1df" : "#eef4ff", color: admin.role === "owner" ? "#a35e10" : "#4b6591" }}><ShieldCheck size={11} style={{ display: "inline", verticalAlign: "middle" }} /> {admin.role}</span>{admin.id !== currentAdminId ? <button className="admin-icon-btn danger" onClick={() => void remove(admin)} aria-label="Remove admin"><Trash2 size={14} /></button> : null}</div></div>)}</div>}
      </section>
    </div>
  );
}
