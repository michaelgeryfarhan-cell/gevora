import { NextRequest, NextResponse } from "next/server";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { adminApiGuard } from "@/lib/auth";
import { dbQuery, getDb } from "@/lib/db";

type InvoiceRow = RowDataPacket & { id: number; total_amount: number | string; paid_amount: number | string; status: string };
type Context = { params: Promise<{ id: string }> };
const statuses = ["draft", "sent", "dp_paid", "paid", "overdue", "cancelled"];

export async function PUT(request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID invoice tidak valid." }, { status: 400 });

  let connection: PoolConnection | undefined;
  try {
    const body = await request.json() as { status?: unknown; payment_amount?: unknown; payment_date?: unknown; payment_method?: unknown; payment_note?: unknown };
    connection = await getDb().getConnection();
    await connection.beginTransaction();
    const [rows] = await connection.execute<InvoiceRow[]>("SELECT id, total_amount, paid_amount, status FROM invoices WHERE id = ? LIMIT 1 FOR UPDATE", [id]);
    const invoice = rows[0];
    if (!invoice) { await connection.rollback(); return NextResponse.json({ error: "Invoice tidak ditemukan." }, { status: 404 }); }

    const totalAmount = Number(invoice.total_amount);
    let paidAmount = Number(invoice.paid_amount) || 0;
    let paymentDelta = 0;
    if (body.payment_amount !== undefined) {
      paymentDelta = Math.round(Number(body.payment_amount));
      if (!Number.isFinite(paymentDelta) || paymentDelta <= 0) { await connection.rollback(); return NextResponse.json({ error: "Jumlah pembayaran harus lebih dari nol." }, { status: 400 }); }
      paidAmount += paymentDelta;
    }
    const requested = body.status === undefined ? invoice.status : String(body.status);
    if (!statuses.includes(requested)) { await connection.rollback(); return NextResponse.json({ error: "Status invoice tidak valid." }, { status: 400 }); }
    if (requested === "paid" && paidAmount < totalAmount) {
      paymentDelta += totalAmount - paidAmount;
      paidAmount = totalAmount;
    }
    if (paidAmount > totalAmount) { await connection.rollback(); return NextResponse.json({ error: "Total pembayaran melebihi nilai invoice." }, { status: 400 }); }
    if (requested === "dp_paid" && paidAmount <= 0) { await connection.rollback(); return NextResponse.json({ error: "Catat nominal DP terlebih dahulu agar status berubah menjadi DP diterima." }, { status: 400 }); }
    if (requested === "cancelled" && paidAmount > 0) { await connection.rollback(); return NextResponse.json({ error: "Invoice yang sudah menerima pembayaran tidak dapat dibatalkan langsung. Catat penyelesaian/refund secara terpisah." }, { status: 409 }); }

    let status = requested;
    if (paidAmount >= totalAmount && totalAmount > 0) status = "paid";
    else if (paidAmount > 0 && requested !== "cancelled") status = "dp_paid";
    if (requested === "cancelled") status = "cancelled";
    if (requested === "sent" && paidAmount === 0) status = "sent";
    if (requested === "draft" && paidAmount === 0) status = "draft";
    if (requested === "overdue" && paidAmount === 0) status = "overdue";

    if (paymentDelta > 0) {
      const paymentDate = typeof body.payment_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.payment_date) ? body.payment_date : new Date().toISOString().slice(0, 10);
      const paymentMethod = typeof body.payment_method === "string" ? body.payment_method.slice(0, 40) : "manual";
      const paymentNote = typeof body.payment_note === "string" ? body.payment_note.slice(0, 500) : "";
      await connection.execute<ResultSetHeader>(
        "INSERT INTO invoice_payments (invoice_id, amount, payment_date, payment_method, notes) VALUES (?, ?, ?, ?, ?)",
        [id, paymentDelta, paymentDate, paymentMethod, paymentNote || null],
      );
    }
    await connection.execute("UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?", [paidAmount, status, id]);
    await connection.commit();
    return NextResponse.json({ ok: true, paid_amount: paidAmount, status, payment_recorded: paymentDelta });
  } catch (error) {
    if (connection) { try { await connection.rollback(); } catch { /* Keep the original database error. */ } }
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invoice gagal diperbarui." }, { status: 500 });
  } finally {
    connection?.release();
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "ID invoice tidak valid." }, { status: 400 });
  try {
    const rows = await dbQuery<InvoiceRow[]>("SELECT id, total_amount, paid_amount, status FROM invoices WHERE id = ? LIMIT 1", [id]);
    if (!rows[0]) return NextResponse.json({ error: "Invoice tidak ditemukan." }, { status: 404 });
    if (rows[0].status !== "draft" || Number(rows[0].paid_amount) > 0) return NextResponse.json({ error: "Hanya invoice draft tanpa pembayaran yang dapat dihapus." }, { status: 409 });
    await getDb().execute("DELETE FROM invoices WHERE id = ?", [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invoice gagal dihapus." }, { status: 500 });
  }
}
