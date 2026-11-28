import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { adminApiGuard } from "@/lib/auth";
import { dbExecute, dbQuery, getDb } from "@/lib/db";

const allowedStatuses = ["draft", "sent", "dp_paid", "paid", "overdue", "cancelled"] as const;
type InvoiceStatus = (typeof allowedStatuses)[number];
type InvoiceRow = RowDataPacket & Record<string, unknown>;

type InvoiceInputItem = { description?: unknown; quantity?: unknown; unit_price?: unknown };

function text(value: unknown, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

function validDate(value: unknown) {
  const date = String(value ?? "").trim();
  if (!date) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
}

export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    await dbExecute("UPDATE invoices SET status = 'overdue' WHERE due_date < CURDATE() AND paid_amount < total_amount AND status IN ('sent', 'dp_paid')");
    const invoices = await dbQuery<InvoiceRow[]>(
      `SELECT i.*, COUNT(ii.id) AS item_count,
        GREATEST(i.total_amount - i.paid_amount, 0) AS balance_due
       FROM invoices i LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
       GROUP BY i.id ORDER BY i.issue_date DESC, i.id DESC LIMIT 500`,
    );
    return NextResponse.json({ invoices });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal memuat invoice. Pastikan migrasi 002 sudah dijalankan." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;

  let connection: PoolConnection | undefined;
  try {
    const body = await request.json() as Record<string, unknown>;
    const clientName = text(body.client_name, 160);
    const clientCompany = text(body.client_company, 180);
    const clientEmail = text(body.client_email, 190).toLowerCase();
    const clientPhone = text(body.client_phone, 32);
    const clientAddress = text(body.client_address, 3000);
    const issueDate = validDate(body.issue_date) ?? new Date().toISOString().slice(0, 10);
    const dueDate = validDate(body.due_date);
    const notes = text(body.notes, 5000);
    const items = Array.isArray(body.items) ? body.items as InvoiceInputItem[] : [];
    const discountAmount = Math.max(0, Math.round(Number(body.discount_amount) || 0));

    if (!clientName) return NextResponse.json({ error: "Nama klien wajib diisi." }, { status: 400 });
    if (clientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) return NextResponse.json({ error: "Format email klien tidak valid." }, { status: 400 });
    if (!items.length || items.length > 30) return NextResponse.json({ error: "Tambahkan minimal satu item (maksimal 30 item)." }, { status: 400 });

    const cleanItems = items.map((item) => ({
      description: text(item.description, 255),
      quantity: Number(item.quantity),
      unitPrice: Math.round(Number(item.unit_price)),
    }));
    if (cleanItems.some((item) => !item.description || !Number.isFinite(item.quantity) || item.quantity <= 0 || item.quantity > 10000 || !Number.isFinite(item.unitPrice) || item.unitPrice < 0 || item.unitPrice > 1_000_000_000_000)) {
      return NextResponse.json({ error: "Periksa deskripsi, kuantitas, dan harga setiap item." }, { status: 400 });
    }
    const subtotal = cleanItems.reduce((sum, item) => sum + Math.round(item.quantity * item.unitPrice), 0);
    const totalAmount = Math.max(0, subtotal - discountAmount);
    if (discountAmount > subtotal) return NextResponse.json({ error: "Diskon tidak boleh melebihi subtotal." }, { status: 400 });

    const requestedStatus = allowedStatuses.includes(body.status as InvoiceStatus) ? body.status as InvoiceStatus : "draft";
    let paidAmount = Math.max(0, Math.round(Number(body.paid_amount) || 0));
    if (requestedStatus === "paid" && paidAmount < totalAmount) paidAmount = totalAmount;
    if (requestedStatus === "dp_paid" && paidAmount <= 0) return NextResponse.json({ error: "Invoice DP harus memiliki nominal pembayaran awal." }, { status: 400 });
    if (paidAmount > totalAmount) return NextResponse.json({ error: "Pembayaran tidak boleh melebihi total invoice." }, { status: 400 });
    const status: InvoiceStatus = paidAmount >= totalAmount && totalAmount > 0 ? "paid" : paidAmount > 0 ? "dp_paid" : requestedStatus;

    connection = await getDb().getConnection();
    await connection.beginTransaction();

    let clientId: number | null = null;
    const lookup = clientEmail ? [clientEmail] : clientPhone ? [clientPhone] : [];
    if (lookup.length) {
      const [existing] = await connection.execute<RowDataPacket[]>(
        clientEmail ? "SELECT id FROM clients WHERE email = ? ORDER BY id DESC LIMIT 1" : "SELECT id FROM clients WHERE phone = ? ORDER BY id DESC LIMIT 1",
        lookup,
      );
      if (existing.length) {
        clientId = Number((existing[0] as { id: number }).id);
        await connection.execute(
          "UPDATE clients SET name = ?, company = ?, email = ?, phone = ?, address = ?, status = 'active' WHERE id = ?",
          [clientName, clientCompany, clientEmail || null, clientPhone, clientAddress || null, clientId],
        );
      }
    }
    if (!clientId) {
      const [clientResult] = await connection.execute<ResultSetHeader>(
        "INSERT INTO clients (name, company, email, phone, address) VALUES (?, ?, ?, ?, ?)",
        [clientName, clientCompany, clientEmail || null, clientPhone, clientAddress || null],
      );
      clientId = clientResult.insertId;
    }

    const invoiceNumber = `INV-${issueDate.replaceAll("-", "")}-${randomBytes(4).toString("hex").toUpperCase()}`;
    const publicToken = randomBytes(24).toString("hex");
    const [invoiceResult] = await connection.execute<ResultSetHeader>(
      `INSERT INTO invoices
       (invoice_number, public_token, client_id, client_name, client_company, client_email, client_phone, client_address,
        issue_date, due_date, subtotal, discount_amount, total_amount, paid_amount, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [invoiceNumber, publicToken, clientId ?? null, clientName, clientCompany, clientEmail || null, clientPhone, clientAddress || null,
        issueDate, dueDate, subtotal, discountAmount, totalAmount, paidAmount, status, notes || null],
    );
    const invoiceId = invoiceResult.insertId;
    for (const item of cleanItems) {
      await connection.execute(
        "INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)",
        [invoiceId, item.description, item.quantity, item.unitPrice, Math.round(item.quantity * item.unitPrice)],
      );
    }
    if (paidAmount > 0) {
      await connection.execute(
        "INSERT INTO invoice_payments (invoice_id, amount, payment_date, payment_method, notes) VALUES (?, ?, ?, 'manual', 'Pembayaran awal saat invoice dibuat')",
        [invoiceId, paidAmount, issueDate],
      );
    }
    await connection.commit();
    return NextResponse.json({ ok: true, id: invoiceId, invoice_number: invoiceNumber, public_token: publicToken }, { status: 201 });
  } catch (error) {
    if (connection) { try { await connection.rollback(); } catch { /* Keep the original database error. */ } }
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invoice gagal dibuat." }, { status: 500 });
  } finally {
    connection?.release();
  }
}
