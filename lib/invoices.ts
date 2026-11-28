import type { RowDataPacket } from "mysql2/promise";
import { dbQuery } from "@/lib/db";

export type InvoiceItemRow = RowDataPacket & {
  id: number;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export type InvoicePaymentRow = RowDataPacket & { id: number; amount: number | string; payment_date: string | Date; payment_method: string; notes: string | null };

export type InvoiceRecord = RowDataPacket & {
  id: number;
  invoice_number: string;
  public_token: string;
  client_name: string;
  client_company: string;
  client_email: string | null;
  client_phone: string;
  client_address: string | null;
  issue_date: string | Date;
  due_date: string | Date | null;
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  paid_amount: number;
  status: string;
  notes: string | null;
};

export async function getInvoiceByToken(token: string) {
  const rows = await dbQuery<InvoiceRecord[]>("SELECT * FROM invoices WHERE public_token = ? LIMIT 1", [token]);
  if (!rows[0]) return null;
  const [items, payments] = await Promise.all([
    dbQuery<InvoiceItemRow[]>("SELECT id, description, quantity, unit_price, line_total FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC", [rows[0].id]),
    dbQuery<InvoicePaymentRow[]>("SELECT id, amount, payment_date, payment_method, notes FROM invoice_payments WHERE invoice_id = ? ORDER BY payment_date ASC, id ASC", [rows[0].id]),
  ]);
  return { invoice: rows[0], items, payments };
}

export function dateValue(value: string | Date | null) {
  if (!value) return "-";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}
