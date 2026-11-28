import { notFound } from "next/navigation";
import { CheckCircle2, FileText } from "lucide-react";
import { PrintButton } from "@/components/invoices/print-button";
import { getInvoiceByToken, dateValue } from "@/lib/invoices";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice — GEVORA", robots: { index: false, follow: false } };
const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" });
function prettyDate(value: string | Date | null) {
  const raw = dateValue(value);
  return raw === "-" ? raw : dateFormat.format(new Date(`${raw}T00:00:00`));
}

export default async function PublicInvoicePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await getInvoiceByToken(token).catch(() => null);
  if (!data) notFound();
  const { invoice, items, payments } = data;
  const balance = Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount));
  const statusLabels: Record<string, string> = { draft: "Draft", sent: "Menunggu pembayaran", dp_paid: "DP diterima", paid: "Lunas", overdue: "Jatuh tempo", cancelled: "Dibatalkan" };

  return (
    <main className="public-invoice-page">
      <div className="public-invoice-toolbar no-print">
        <a href="/" className="public-invoice-brand"><span>G</span> GEVORA</a>
        <PrintButton />
      </div>
      <article className="public-invoice-sheet">
        <div className="public-invoice-head">
          <div><span className="public-invoice-kicker">INVOICE</span><h1>{invoice.invoice_number}</h1><p>Terima kasih telah mempercayakan proyek Anda.</p></div>
          <div className={`public-invoice-status ${invoice.status}`}><CheckCircle2 size={15} /> {statusLabels[invoice.status] || invoice.status}</div>
        </div>
        <div className="public-invoice-parties">
          <div><span>DARI</span><strong>GEVORA</strong><p>Web Development Studio<br/>Indonesia</p></div>
          <div><span>DITAGIHKAN KEPADA</span><strong>{invoice.client_name}</strong><p>{invoice.client_company ? <>{invoice.client_company}<br/></> : null}Indonesia</p></div>
          <div><span>DETAIL INVOICE</span><p>Tanggal: <strong>{prettyDate(invoice.issue_date)}</strong><br/>Jatuh tempo: <strong>{prettyDate(invoice.due_date)}</strong></p></div>
        </div>
        <div className="public-invoice-table-wrap"><table className="public-invoice-table"><thead><tr><th>Deskripsi</th><th>Qty</th><th>Harga</th><th>Total</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td>{item.description}</td><td>{Number(item.quantity).toLocaleString("id-ID")}</td><td>{idr.format(Number(item.unit_price))}</td><td>{idr.format(Number(item.line_total))}</td></tr>)}</tbody></table></div>
        <div className="public-invoice-bottom">
          <div className="public-invoice-notes"><span>CATATAN</span><p>{invoice.notes || "Silakan hubungi kami jika ada pertanyaan mengenai invoice ini."}</p><small>Dokumen ini merupakan invoice komersial, bukan faktur pajak.</small></div>
          <div className="public-invoice-totals"><div><span>Subtotal</span><strong>{idr.format(Number(invoice.subtotal))}</strong></div><div><span>Diskon</span><strong>− {idr.format(Number(invoice.discount_amount))}</strong></div><div className="grand"><span>Total</span><strong>{idr.format(Number(invoice.total_amount))}</strong></div><div><span>Sudah dibayar</span><strong>{idr.format(Number(invoice.paid_amount))}</strong></div><div className="balance"><span>Sisa pembayaran</span><strong>{idr.format(balance)}</strong></div></div>
        </div>
        {payments.length ? <section className="public-invoice-payments"><span>RIWAYAT PEMBAYARAN</span>{payments.map((payment) => <div key={payment.id}><span>{prettyDate(payment.payment_date)}{payment.notes ? ` · ${payment.notes}` : ""}</span><strong>{idr.format(Number(payment.amount))}</strong></div>)}</section> : null}
        <footer className="public-invoice-footer"><FileText size={14}/> GEVORA · Crafted with care</footer>
      </article>
    </main>
  );
}
