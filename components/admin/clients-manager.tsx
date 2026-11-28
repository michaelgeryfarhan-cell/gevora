"use client";

import { useEffect, useMemo, useState } from "react";
import { Archive, Building2, Mail, MessageCircle, Search, Users } from "lucide-react";

type Client = { id: number; name: string; company: string; email: string | null; phone: string; address: string | null; notes: string | null; status: "active" | "archived"; invoice_count: number; total_value: number; received_value: number; last_activity: string | null };
const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
function whatsappPhone(value: string) { let phone = value.replace(/\D/g, ""); if (phone.startsWith("0")) phone = `62${phone.slice(1)}`; return phone; }

export function ClientsManager() {
  const [clients, setClients] = useState<Client[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "archived">("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError("");
    try { const response = await fetch("/api/admin/clients", { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Gagal memuat klien."); setClients(data.clients || []); }
    catch (err) { setError(err instanceof Error ? err.message : "Gagal memuat klien."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  const filtered = useMemo(() => clients.filter((client) => (filter === "all" || client.status === filter) && `${client.name} ${client.company} ${client.email || ""} ${client.phone}`.toLowerCase().includes(query.toLowerCase())), [clients, filter, query]);
  async function setStatus(client: Client) {
    const status = client.status === "active" ? "archived" : "active";
    const response = await fetch(`/api/admin/clients/${client.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Status klien gagal diubah."); return; }
    await load();
  }
  const activeCount = clients.filter((client) => client.status === "active").length;
  const totalValue = clients.reduce((sum, client) => sum + Number(client.total_value), 0);
  const received = clients.reduce((sum, client) => sum + Number(client.received_value), 0);

  return <div className="client-workspace">
    <div className="invoice-page-heading"><div><span className="admin-eyebrow">CLIENT RELATIONSHIP</span><h2>Client directory</h2><p>Kontak tersimpan otomatis saat Anda membuat invoice untuk klien.</p></div><span className="client-record-count"><Users size={15}/> {clients.length} klien</span></div>
    <div className="invoice-metrics"><div className="invoice-metric"><span><Users size={17}/> Klien aktif</span><strong>{activeCount}</strong><small>Kontak yang masih dikelola</small></div><div className="invoice-metric"><span><Building2 size={17}/> Nilai proyek</span><strong>{idr.format(totalValue)}</strong><small>Akumulasi invoice aktif</small></div><div className="invoice-metric"><span><MessageCircle size={17}/> Pembayaran diterima</span><strong>{idr.format(received)}</strong><small>Jumlah yang dicatat dari klien</small></div></div>
    <section className="admin-panel invoice-list-panel"><div className="invoice-list-heading"><div><h3>Semua klien</h3><p>Riwayat klien dan kontak untuk follow-up.</p></div><div className="invoice-search"><Search size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama, bisnis, email..."/></div></div>
      <div className="invoice-filter-row">{(["all", "active", "archived"] as const).map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item === "all" ? "Semua" : item === "active" ? "Aktif" : "Arsip"}</button>)}</div>
      {error ? <p className="admin-error invoice-message">{error}</p> : null}
      {loading ? <div className="invoice-empty">Memuat klien...</div> : filtered.length === 0 ? <div className="invoice-empty"><Users size={27}/><strong>Belum ada klien</strong><span>Klien akan muncul otomatis setelah invoice pertama dibuat.</span></div> : <div className="client-card-grid">{filtered.map((client) => <article className="client-card" key={client.id}><div className="client-card-top"><span className="client-avatar">{client.name.slice(0,1).toUpperCase()}</span><span className={`invoice-status ${client.status === "active" ? "paid" : "cancelled"}`}>{client.status === "active" ? "Aktif" : "Arsip"}</span></div><h4>{client.name}</h4><p className="client-company">{client.company || "Personal client"}</p><div className="client-contact-info">{client.email ? <span><Mail size={12}/>{client.email}</span> : null}{client.phone ? <span><MessageCircle size={12}/>{client.phone}</span> : null}</div><div className="client-value-row"><span><small>Nilai proyek</small><strong>{idr.format(Number(client.total_value))}</strong></span><span><small>Invoice</small><strong>{Number(client.invoice_count)}</strong></span></div><div className="client-card-actions">{client.phone ? <a href={`https://wa.me/${whatsappPhone(client.phone)}`} target="_blank" rel="noreferrer"><MessageCircle size={13}/> WhatsApp</a> : <span/>}<button type="button" onClick={() => void setStatus(client)}><Archive size={13}/>{client.status === "active" ? "Arsipkan" : "Aktifkan"}</button></div></article>)}</div>}
    </section>
  </div>;
}
