import { NextRequest, NextResponse } from "next/server";
import { dbExecute } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Honeypot field: normal visitors never see or fill it.
    if (String(body.website || "").trim()) return NextResponse.json({ ok: true });

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const subject = String(body.subject || "New portfolio inquiry").trim() || "New portfolio inquiry";
    const message = String(body.message || "").trim();
    if (name.length < 2 || name.length > 120) return NextResponse.json({ error: "Nama harus berisi 2–120 karakter." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) return NextResponse.json({ error: "Alamat email tidak valid." }, { status: 400 });
    if (message.length < 10 || message.length > 5000) return NextResponse.json({ error: "Pesan harus berisi 10–5000 karakter." }, { status: 400 });

    await dbExecute("INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)", [name, email, subject.slice(0, 180), message]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json({ error: "Pesan belum tersimpan. Pastikan database MySQL sudah aktif." }, { status: 500 });
  }
}
