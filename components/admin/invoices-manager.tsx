"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowDownToLine, CalendarDays, Check, CircleDollarSign, FilePlus2, FileText, Mail, MessageCircle, Plus, Printer, Receipt, Search, Send, Trash2, Wallet, X } from "lucide-react";

type InvoiceStatus = "draft" | "sent" | "dp_paid" | "paid" | "overdue" | "cancelled";
type InvoiceRow = {
  id: number; invoice_number: string; public_token: string; client_name: string; client_company: string;
  client_email: string | null; client_phone: string; issue_date: string; due_date: string | null;
  subtotal: number; discount_amount: number; total_amount: number; paid_amount: number; balance_due: number;
  status: InvoiceStatus; item_count: number; notes: string | null;
};
type DraftItem = { description: string; quantity: string; unit_price: string };

const currency = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const statusLabels: Record<InvoiceStatus, string> = { draft: "Draft", sent: "Menunggu", dp_paid: "DP diterima", paid: "Lunas", overdue: "Jatuh tempo", cancelled: "Dibatalkan" };
const statusOptions: InvoiceStatus[] = ["draft", "sent", "dp_paid", "paid", "overdue", "cancelled"];

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function prettyDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}
function phoneForWhatsApp(value: string) {
  let phone = value.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = `62${phone.slice(1)}`;
  return phone;
}

export function InvoicesManager() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | InvoiceStatus>("all");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientCompany, setClientCompany] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [issueDate, setIssueDate] = useState(today());
  const [dueDate, setDueDate] = useState("");
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<DraftItem[]>([{ description: "Pembuatan website", quantity: "1", unit_price: "750000" }]);

  async function loadInvoices() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/invoices", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal memuat invoice.");
      setInvoices(data.invoices || []);
    } catch (err) { setError(err instanceof Error ? err.message : "Tidak dapat memuat invoice."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void loadInvoices(); }, []);

  const totals = useMemo(() => ({
    total: invoices.filter((invoice) => invoice.status !== "draft" && invoice.status !== "cancelled").reduce((sum, invoice) => sum + Number(invoice.total_amount), 0),
    received: invoices.reduce((sum, invoice) => sum + Number(invoice.paid_amount), 0),
    outstanding: invoices.filter((invoice) => ["sent", "dp_paid", "overdue"].includes(invoice.status)).reduce((sum, invoice) => sum + Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount)), 0),
  }), [invoices]);
  const visibleInvoices = useMemo(() => invoices.filter((invoice) => {
    const matchesFilter = filter === "all" || invoice.status === filter;
    const q = query.toLowerCase();
    return matchesFilter && (!q || invoice.invoice_number.toLowerCase().includes(q) || invoice.client_name.toLowerCase().includes(q) || (invoice.client_company || "").toLowerCase().includes(q));
  }), [invoices, filter, query]);

  function setItem(index: number, key: keyof DraftItem, value: string) {
    setItems((current) => current.map((item, i) => i === index ? { ...item, [key]: value } : item));
  }
  function resetForm() {
    setShowForm(false); setClientName(""); setClientCompany(""); setClientEmail(""); setClientPhone(""); setClientAddress("");
    setIssueDate(today()); setDueDate(""); setDiscount("0"); setNotes(""); setItems([{ description: "Pembuatan website", quantity: "1", unit_price: "750000" }]);
  }
  const subtotal = items.reduce((sum, item) => sum + Math.round((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)), 0);
  const grandTotal = Math.max(0, subtotal - (Number(discount) || 0));

  async function createInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/invoices", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_name: clientName, client_company: clientCompany, client_email: clientEmail, client_phone: clientPhone, client_address: clientAddress, issue_date: issueDate, due_date: dueDate, discount_amount: Number(discount) || 0, notes, items }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Invoice gagal dibuat.");
      setNotice(`Invoice ${data.invoice_number} berhasil dibuat.`); resetForm(); await loadInvoices();
    } catch (err) { setError(err instanceof Error ? err.message : "Terjadi kesalahan."); }
    finally { setSaving(false); }
  }

  async function updateInvoice(invoice: InvoiceRow, payload: { status?: InvoiceStatus; payment_amount?: number; payment_date?: string }) {
    try {
      const response = await fetch(`/api/admin/invoices/${invoice.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Status invoice gagal diperbarui.");
      setNotice(`${invoice.invoice_number}: ${statusLabels[data.status as InvoiceStatus] || data.status}.`);
      await loadInvoices();
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal memperbarui invoice."); }
  }

  async function recordPayment(invoice: InvoiceRow) {
    const remaining = Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount));
    const raw = window.prompt(`Sisa tagihan ${currency.format(remaining)}. Masukkan nominal pembayaran yang diterima:`);
    if (raw === null) return;
    const amount = Number(raw.replace(/[^0-9]/g, ""));
    if (!Number.isFinite(amount) || amount <= 0) { setError("Masukkan nominal pembayaran yang valid."); return; }
    await updateInvoice(invoice, { payment_amount: amount, payment_date: today() });
  }

  async function deleteInvoice(invoice: InvoiceRow) {
    if (!window.confirm(`Hapus invoice draft ${invoice.invoice_number}?`)) return;
    try {
      const response = await fetch(`/api/admin/invoices/${invoice.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Invoice tidak dapat dihapus.");
      setNotice("Invoice draft berhasil dihapus."); await loadInvoices();
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menghapus invoice."); }
  }

  function shareText(invoice: InvoiceRow) {
    const url = `${window.location.origin}/invoice/${invoice.public_token}`;
    const balance = Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount));
    return `Halo ${invoice.client_name}, berikut invoice ${invoice.invoice_number} dari GEVORA.\nTotal: ${currency.format(Number(invoice.total_amount))}\nSudah dibayar: ${currency.format(Number(invoice.paid_amount))}\nSisa pembayaran: ${currency.format(balance)}\nJatuh tempo: ${prettyDate(invoice.due_date)}\n\nLihat invoice: ${url}\n\nTerima kasih.`;
  }
  function shareWhatsApp(invoice: InvoiceRow) {
    const phone = phoneForWhatsApp(invoice.client_phone);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(shareText(invoice))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }
  function shareEmail(invoice: InvoiceRow) {
    if (!invoice.client_email) { setError("Email klien belum diisi pada invoice ini."); return; }
    const subject = `Invoice ${invoice.invoice_number} — GEVORA`;
    const body = `${shareText(invoice)}\n\nAnda dapat menyimpan halaman invoice sebagai PDF melalui tombol Cetak / Simpan PDF.`;
    window.location.href = `mailto:${encodeURIComponent(invoice.client_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="invoice-workspace">
      <div className="invoice-page-heading">
        <div><span className="admin-eyebrow">BUSINESS WORKSPACE</span><h2>Invoices & Payments</h2><p>Kelola tagihan, catat DP, dan bagikan invoice ke klien.</p></div>
        <button className="admin-btn admin-btn-primary invoice-new-button" onClick={() => setShowForm((value) => !value)}><FilePlus2 size={16}/>{showForm ? "Tutup form" : "Buat invoice"}</button>
      </div>

      <div className="invoice-metrics">
        <div className="invoice-metric"><span><Wallet size={17}/> Total tertagih</span><strong>{currency.format(totals.total)}</strong><small>Akumulasi semua invoice kecuali pembatalan</small></div>
        <div className="invoice-metric received"><span><Check size={17}/> Pembayaran diterima</span><strong>{currency.format(totals.received)}</strong><small>Nominal pembayaran yang Anda catat</small></div>
        <div className="invoice-metric outstanding"><span><CircleDollarSign size={17}/> Sisa tagihan</span><strong>{currency.format(totals.outstanding)}</strong><small>Belum termasuk invoice dibatalkan</small></div>
      </div>

      {showForm ? <form className="admin-panel invoice-create-panel" onSubmit={createInvoice}>
        <div className="invoice-form-title"><div><span className="admin-eyebrow">NEW DOCUMENT</span><h3>Buat invoice baru</h3><p>Detail klien dan item akan disimpan sebagai riwayat transaksi.</p></div><button type="button" className="admin-icon-btn" aria-label="Tutup form" onClick={resetForm}><X size={17}/></button></div>
        <div className="invoice-form-section"><h4>Informasi klien</h4><div className="admin-form-grid">
          <div className="admin-field"><label>Nama klien *</label><input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Nama lengkap" required maxLength={160}/></div>
          <div className="admin-field"><label>Nama bisnis</label><input value={clientCompany} onChange={(e) => setClientCompany(e.target.value)} placeholder="Nama perusahaan / brand" maxLength={180}/></div>
          <div className="admin-field"><label>Email</label><input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="klien@email.com"/></div>
          <div className="admin-field"><label>WhatsApp</label><input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="08xxxxxxxxxx"/></div>
          <div className="admin-field full"><label>Alamat (opsional)</label><input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="Alamat penagihan"/></div>
        </div></div>
        <div className="invoice-form-section"><div className="invoice-form-section-heading"><h4>Item pekerjaan</h4><button className="admin-btn admin-btn-secondary" type="button" onClick={() => setItems((current) => [...current, { description: "", quantity: "1", unit_price: "0" }])}><Plus size={14}/> Tambah item</button></div>
          <div className="invoice-item-editor">{items.map((item, index) => <div className="invoice-item-row" key={index}><div className="admin-field"><label>Deskripsi</label><input value={item.description} onChange={(e) => setItem(index, "description", e.target.value)} placeholder="Contoh: Landing page" required/></div><div className="admin-field"><label>Qty</label><input type="number" min="0.01" step="0.01" value={item.quantity} onChange={(e) => setItem(index, "quantity", e.target.value)} required/></div><div className="admin-field"><label>Harga satuan (Rp)</label><input type="number" min="0" step="1000" value={item.unit_price} onChange={(e) => setItem(index, "unit_price", e.target.value)} required/></div><div className="invoice-item-total"><span>Total</span><strong>{currency.format((Number(item.quantity) || 0) * (Number(item.unit_price) || 0))}</strong></div>{items.length > 1 ? <button type="button" className="admin-icon-btn danger invoice-item-remove" onClick={() => setItems((current) => current.filter((_, i) => i !== index))} aria-label="Hapus item"><Trash2 size={15}/></button> : null}</div>)}</div>
        </div>
        <div className="invoice-form-bottom"><div className="invoice-form-meta"><div className="admin-field"><label>Tanggal invoice</label><input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} required/></div><div className="admin-field"><label>Jatuh tempo</label><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}/></div><div className="admin-field"><label>Diskon (Rp)</label><input type="number" min="0" step="1000" value={discount} onChange={(e) => setDiscount(e.target.value)}/></div><div className="admin-field full"><label>Catatan</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan pembayaran, detail rekening, atau kesepakatan proyek..."/></div></div><div className="invoice-total-card"><span>Subtotal</span><strong>{currency.format(subtotal)}</strong><span>Diskon</span><strong>− {currency.format(Number(discount) || 0)}</strong><div><span>Total invoice</span><strong>{currency.format(grandTotal)}</strong></div><small>DP/pembayaran dapat dicatat setelah invoice dibuat.</small></div></div>
        <div className="admin-form-actions"><button className="admin-btn admin-btn-primary" type="submit" disabled={saving}><FilePlus2 size={15}/>{saving ? "Menyimpan..." : "Simpan invoice"}</button><button className="admin-btn admin-btn-secondary" type="button" onClick={resetForm}>Batal</button></div>
      </form> : null}

      {notice ? <p className="admin-toast invoice-message">{notice}</p> : null}{error ? <p className="admin-error invoice-message">{error}</p> : null}

      <section className="admin-panel invoice-list-panel">
        <div className="invoice-list-heading"><div><h3>Daftar invoice</h3><p>Semua invoice dan aktivitas pembayaran klien.</p></div><div className="invoice-search"><Search size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari invoice atau klien..."/></div></div>
        <div className="invoice-filter-row">{(["all", ...statusOptions] as const).map((item) => <button key={item} type="button" className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item === "all" ? "Semua" : statusLabels[item]}</button>)}</div>
        {loading ? <div className="invoice-empty"><span className="invoice-loader"/>Memuat invoice...</div> : visibleInvoices.length === 0 ? <div className="invoice-empty"><Receipt size={28}/><strong>Belum ada invoice</strong><span>Buat invoice pertama setelah klien menyetujui penawaran proyek.</span></div> : <div className="invoice-table-wrap"><table className="admin-table invoice-table"><thead><tr><th>Invoice / Klien</th><th>Tanggal</th><th>Total</th><th>Dibayar</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{visibleInvoices.map((invoice) => <tr key={invoice.id}><td><strong>{invoice.invoice_number}</strong><span className="invoice-client-name">{invoice.client_name}{invoice.client_company ? ` · ${invoice.client_company}` : ""}</span></td><td>{prettyDate(invoice.issue_date)}<small className="invoice-due">Jatuh tempo: {prettyDate(invoice.due_date)}</small></td><td><strong>{currency.format(Number(invoice.total_amount))}</strong></td><td>{currency.format(Number(invoice.paid_amount))}<small className="invoice-due">Sisa {currency.format(Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount)))}</small></td><td><span className={`invoice-status ${invoice.status}`}>{statusLabels[invoice.status]}</span></td><td><div className="invoice-row-actions"><a className="admin-icon-btn" href={`/invoice/${invoice.public_token}`} target="_blank" rel="noreferrer" title="Lihat invoice"><FileText size={15}/></a><button className="admin-icon-btn" type="button" onClick={() => shareWhatsApp(invoice)} title="Kirim WhatsApp" disabled={!invoice.client_phone}><MessageCircle size={15}/></button><button className="admin-icon-btn" type="button" onClick={() => shareEmail(invoice)} title="Kirim email" disabled={!invoice.client_email}><Mail size={15}/></button>{invoice.status === "draft" ? <button className="admin-icon-btn" type="button" onClick={() => void updateInvoice(invoice, { status: "sent" })} title="Tandai sudah dikirim"><Send size={14}/></button> : null}{invoice.status !== "paid" && invoice.status !== "cancelled" ? <button className="admin-icon-btn invoice-pay-action" type="button" onClick={() => void recordPayment(invoice)} title="Catat pembayaran"><Wallet size={15}/></button> : null}{invoice.status === "draft" && Number(invoice.paid_amount) === 0 ? <button className="admin-icon-btn danger" type="button" onClick={() => void deleteInvoice(invoice)} title="Hapus draft"><Trash2 size={15}/></button> : null}</div></td></tr>)}</tbody></table></div>}
        <div className="invoice-list-foot"><span><CalendarDays size={13}/> {visibleInvoices.length} invoice ditampilkan</span><span><ArrowDownToLine size={13}/> Cetak PDF dari halaman invoice publik</span></div>
      </section>
      <p className="invoice-disclaimer">Catatan: nominal pembayaran dicatat manual oleh admin. Email akan dibuka sebagai draft di aplikasi email perangkat Anda; WhatsApp membuka pesan siap kirim. Invoice ini adalah dokumen komersial, bukan faktur pajak.</p>
    </div>
  );
}
