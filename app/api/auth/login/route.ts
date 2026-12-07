import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbQuery } from "@/lib/db";
import { createAdminSession } from "@/lib/auth";
import { checkLoginRateLimit, clearLoginRateLimit, getLoginRateLimitKeys, recordFailedLogin } from "@/lib/login-rate-limit";
import type { RowDataPacket } from "mysql2/promise";

type AdminRow = RowDataPacket & { id: number; name: string; email: string; password_hash: string; role: "owner" | "editor" };

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password || email.length > 190 || password.length > 200) {
      return NextResponse.json({ error: "Email dan password wajib diisi." }, { status: 400 });
    }

    const rateLimitKeys = getLoginRateLimitKeys(request, email);
    const currentLimit = await checkLoginRateLimit(rateLimitKeys);
    if (currentLimit.blocked) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan login. Silakan coba lagi beberapa menit." },
        { status: 429, headers: { "Retry-After": String(currentLimit.retryAfter) } },
      );
    }

    const rows = await dbQuery<AdminRow[]>("SELECT id, name, email, password_hash, role FROM admins WHERE email = ? LIMIT 1", [email]);
    const admin = rows[0];
    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      const failedLimit = await recordFailedLogin(rateLimitKeys);
      if (failedLimit.blocked) {
        return NextResponse.json(
          { error: "Terlalu banyak percobaan login. Silakan coba lagi beberapa menit." },
          { status: 429, headers: { "Retry-After": String(failedLimit.retryAfter) } },
        );
      }
      return NextResponse.json({ error: "Email atau password tidak sesuai." }, { status: 401 });
    }

    await clearLoginRateLimit(rateLimitKeys);
    await createAdminSession({ id: admin.id, name: admin.name, email: admin.email, role: admin.role });
    return NextResponse.json({ ok: true, admin: { name: admin.name, email: admin.email, role: admin.role } });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json({ error: "Tidak dapat login. Pastikan database dan AUTH_SECRET sudah dikonfigurasi." }, { status: 500 });
  }
}
