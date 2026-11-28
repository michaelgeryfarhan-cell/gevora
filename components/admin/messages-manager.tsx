"use client";

import { useEffect, useState } from "react";
import { Mail, Trash2 } from "lucide-react";

type Message = { id: number; name: string; email: string; subject: string; message: string; status: "unread" | "read" | "replied"; created_at: string };

export function MessagesManager() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<number | null>(null);

  async function load() {
    setLoading(true); setError("");
    try { const r = await fetch("/api/admin/messages", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setMessages(d.messages || []); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat pesan."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function status(id: number, value: Message["status"]) {
    const r = await fetch(`/api/admin/messages/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: value }) }); const d = await r.json();
    if (!r.ok) setError(d.error || "Gagal memperbarui status."); else await load();
  }
  async function remove(id: number) {
    if (!window.confirm("Hapus pesan ini secara permanen?")) return;
    const r = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" }); const d = await r.json();
    if (!r.ok) setError(d.error || "Gagal menghapus pesan."); else { if (selected === id) setSelected(null); await load(); }
  }
  const current = messages.find((item) => item.id === selected);
  return (
    <section className="admin-panel"><h2>Contact inbox <span style={{ color: "#98a3b3", fontWeight: 500 }}>({messages.length})</span></h2><p className="admin-panel-subtitle">Pesan dari form kontak website publik masuk ke sini.</p>
      {error ? <p className="admin-error">{error}</p> : null}
      {loading ? <p className="admin-panel-subtitle" style={{ marginTop: 20 }}>Loading messages...</p> : messages.length === 0 ? <div style={{ padding: "35px 10px", textAlign: "center", color: "#96a2b2" }}><Mail size={25} style={{ margin: "0 auto 10px" }} /><p style={{ fontSize: 11 }}>Belum ada pesan masuk.</p></div> : (
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Sender</th><th>Subject</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{messages.map((message) => <tr key={message.id}><td><strong>{message.name}</strong><br /><span>{message.email}</span></td><td>{message.subject}</td><td>{new Date(message.created_at).toLocaleString("id-ID")}</td><td><span className={`status-pill ${message.status}`}>{message.status}</span></td><td><div className="admin-list-actions"><button className="admin-icon-btn" onClick={() => { setSelected(message.id); if (message.status === "unread") void status(message.id, "read"); }} aria-label="Read message"><Mail size={14} /></button><button className="admin-icon-btn danger" onClick={() => void remove(message.id)} aria-label="Delete message"><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>
      )}
      {current ? <div style={{ marginTop: 20, border: "1px solid #e9edf3", background: "#fbfcfe", padding: 17, borderRadius: 12 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}><div><h3 style={{ margin: 0, fontSize: 14, color: "#1c2e49" }}>{current.subject}</h3><p style={{ margin: "5px 0 0", fontSize: 10, color: "#8190a5" }}>From {current.name} · {current.email}</p></div><button className="admin-btn admin-btn-secondary" onClick={() => setSelected(null)}>Close</button></div><p style={{ color: "#4e6079", fontSize: 12, lineHeight: 1.75, whiteSpace: "pre-wrap", margin: "16px 0" }}>{current.message}</p><div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><a className="admin-btn admin-btn-primary" href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject}`)}`}>Reply by email</a><button className="admin-btn admin-btn-secondary" onClick={() => void status(current.id, "replied")}>Mark replied</button><button className="admin-btn admin-btn-secondary" onClick={() => void status(current.id, "unread")}>Mark unread</button></div></div> : null}
    </section>
  );
}
