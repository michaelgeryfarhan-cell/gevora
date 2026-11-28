import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

type MessageRow = RowDataPacket & { id: number; name: string; email: string; subject: string; message: string; status: "unread" | "read" | "replied"; created_at: string };
export async function GET() {
  const blocked = await adminApiGuard(); if (blocked) return blocked;
  try {
    const messages = await dbQuery<MessageRow[]>("SELECT * FROM messages ORDER BY created_at DESC LIMIT 500");
    return NextResponse.json({ messages });
  } catch { return NextResponse.json({ error: "Gagal memuat pesan." }, { status: 500 }); }
}
