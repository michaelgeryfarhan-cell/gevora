import Link from "next/link";
import { ArrowUpRight, CheckCircle2, CircleDollarSign, FileText, FolderKanban, Mail, MessageCircle, Sparkles, Users, Wallet } from "lucide-react";
import { getAdminStats } from "@/lib/admin-stats";

const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short" });
function prettyDate(value: string | Date) {
  const date = value instanceof Date ? value : new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return dateFormat.format(date);
}

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const maxRevenue = Math.max(1, ...stats.chart.map((item) => item.revenue));
  return (
    <div className="admin-dashboard">
      {!stats.databaseReady ? <div className="admin-db-warning"><strong>Database workspace belum siap</strong><p>Pastikan MySQL tersambung dan jalankan migration <code>002_business_workspace_invoices.sql</code> agar fitur klien, invoice, dan ringkasan pembayaran aktif.</p></div> : null}

      <section className="dashboard-welcome">
        <div><span className="admin-eyebrow">YOUR BUSINESS AT A GLANCE</span><h2>Selamat datang kembali<span>.</span></h2><p>Ini ringkasan aktivitas dan performa workspace GEVORA Anda.</p></div>
        <Link href="/admin/invoices" className="dashboard-primary-action"><FileText size={16}/> Buat invoice baru <ArrowUpRight size={15}/></Link>
      </section>

      <div className="business-stats-grid">
        <article className="business-stat-card revenue-card"><div className="business-stat-top"><span>Pembayaran diterima</span><span className="business-stat-icon"><Wallet size={18}/></span></div><strong>{idr.format(stats.received)}</strong><small>Uang yang sudah dicatat masuk</small><div className="business-stat-accent"/></article>
        <article className="business-stat-card"><div className="business-stat-top"><span>Piutang berjalan</span><span className="business-stat-icon"><CircleDollarSign size={18}/></span></div><strong>{idr.format(stats.outstanding)}</strong><small>Sisa pembayaran dari invoice aktif</small></article>
        <article className="business-stat-card"><div className="business-stat-top"><span>Total invoice</span><span className="business-stat-icon"><FileText size={18}/></span></div><strong>{stats.invoiceCount}</strong><small>Invoice yang tidak dibatalkan</small></article>
        <article className="business-stat-card"><div className="business-stat-top"><span>Klien tersimpan</span><span className="business-stat-icon"><Users size={18}/></span></div><strong>{stats.clients}</strong><small>Kontak dari invoice yang dibuat</small></article>
      </div>

      <div className="dashboard-main-grid">
        <section className="admin-panel dashboard-chart-panel">
          <div className="dashboard-panel-heading"><div><span className="admin-eyebrow">CASH FLOW</span><h3>Pembayaran 6 bulan terakhir</h3><p>Nominal yang sudah Anda catat diterima dari klien.</p></div><span className="chart-period-tag">6 BULAN</span></div>
          <div className="revenue-chart" role="img" aria-label="Grafik pembayaran diterima enam bulan terakhir">
            {stats.chart.map((month) => <div className="revenue-chart-column" key={month.period}><div className="revenue-bar-track"><div className="revenue-bar" style={{ height: `${Math.max(month.revenue > 0 ? 7 : 2, (month.revenue / maxRevenue) * 100)}%` }}/></div><span>{month.label}</span><small>{month.revenue > 0 ? idr.format(month.revenue).replace(",00", "") : "—"}</small></div>)}
          </div>
          {stats.chart.every((item) => item.revenue === 0) ? <p className="chart-empty-note">Grafik akan terisi setelah Anda mencatat pembayaran invoice pertama.</p> : null}
        </section>
        <section className="admin-panel dashboard-shortcuts-panel"><div className="dashboard-panel-heading"><div><span className="admin-eyebrow">QUICK ACTIONS</span><h3>Kerja lebih cepat</h3><p>Akses aktivitas yang paling sering digunakan.</p></div></div>
          <div className="dashboard-action-list"><Link href="/admin/invoices"><span className="dashboard-action-icon orange"><FileText size={17}/></span><span><strong>Buat invoice</strong><small>Tagih klien atau catat DP</small></span><ArrowUpRight size={15}/></Link><Link href="/admin/projects"><span className="dashboard-action-icon blue"><FolderKanban size={17}/></span><span><strong>Perbarui portfolio</strong><small>Kelola karya pilihan</small></span><ArrowUpRight size={15}/></Link><Link href="/admin/messages"><span className="dashboard-action-icon green"><Mail size={17}/></span><span><strong>Pesan calon klien</strong><small>{stats.unread} pesan belum dibaca</small></span><ArrowUpRight size={15}/></Link></div>
        </section>
      </div>

      <section className="admin-panel dashboard-recent-panel">
        <div className="dashboard-panel-heading"><div><span className="admin-eyebrow">LATEST ACTIVITY</span><h3>Invoice terbaru</h3><p>Riwayat tagihan yang baru Anda buat.</p></div><Link href="/admin/invoices" className="dashboard-text-link">Lihat semua <ArrowUpRight size={14}/></Link></div>
        {stats.recentInvoices.length ? <div className="dashboard-recent-table-wrap"><table className="dashboard-recent-table"><thead><tr><th>Invoice</th><th>Klien</th><th>Tanggal</th><th>Total</th><th>Status</th></tr></thead><tbody>{stats.recentInvoices.map((invoice) => <tr key={invoice.id}><td><strong>{invoice.invoice_number}</strong></td><td>{invoice.client_name}</td><td>{prettyDate(invoice.issue_date)}</td><td><strong>{idr.format(Number(invoice.total_amount))}</strong></td><td><span className={`invoice-status ${invoice.status}`}>{({ draft: "Draft", sent: "Menunggu", dp_paid: "DP diterima", paid: "Lunas", overdue: "Jatuh tempo", cancelled: "Dibatalkan" } as Record<string,string>)[invoice.status] || invoice.status}</span></td></tr>)}</tbody></table></div> : <div className="dashboard-empty-state"><FileText size={25}/><strong>Belum ada transaksi</strong><span>Invoice dan catatan pembayaran pertama Anda akan muncul di sini.</span><Link href="/admin/invoices">Buat invoice pertama <ArrowUpRight size={13}/></Link></div>}
      </section>

      <div className="dashboard-portfolio-foot"><span><FolderKanban size={14}/> {stats.projects} proyek portfolio</span><span><Sparkles size={14}/> {stats.skills} keahlian</span><span><MessageCircle size={14}/> {stats.messages} pesan masuk</span><span><CheckCircle2 size={14}/> Data tersimpan di MySQL</span></div>
    </div>
  );
}
