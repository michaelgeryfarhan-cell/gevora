import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { adminApiGuard } from "@/lib/auth";
import { dbQuery } from "@/lib/db";

type ClientRow = RowDataPacket & Record<string, unknown>;
export async function GET() {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;
  try {
    const clients = await dbQuery<ClientRow[]>(
      `SELECT c.id, c.name, c.company, c.email, c.phone, c.address, c.notes, c.status, c.created_at,
        COUNT(i.id) AS invoice_count,
        COALESCE(SUM(CASE WHEN i.status NOT IN ('cancelled','draft') THEN i.total_amount ELSE 0 END), 0) AS total_value,
        COALESCE(SUM(CASE WHEN i.status <> 'cancelled' THEN i.paid_amount ELSE 0 END), 0) AS received_value,
        MAX(i.created_at) AS last_activity
       FROM clients c LEFT JOIN invoices i ON i.client_id = c.id
       GROUP BY c.id ORDER BY last_activity DESC, c.created_at DESC LIMIT 500`,
    );
    return NextResponse.json({ clients });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal memuat daftar klien." }, { status: 500 });
  }
}
