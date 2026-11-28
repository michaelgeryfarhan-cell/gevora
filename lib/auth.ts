import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminUser } from "@/lib/types";
import { dbQuery } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

const COOKIE_NAME = "portofolioweb_admin_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET wajib diisi dengan minimal 32 karakter pada .env.local.");
  }
  return new TextEncoder().encode(secret);
}

export async function createAdminSession(admin: AdminUser) {
  const token = await new SignJWT({ email: admin.email, name: admin.name, role: admin.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(admin.id))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0, sameSite: "lax" });
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  try {
    const token = (await cookies()).get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    const id = Number(payload.sub);
    if (!Number.isInteger(id) || !payload.email || !payload.name || !payload.role) return null;
    if (payload.role !== "owner" && payload.role !== "editor") return null;
    type ActiveAdmin = RowDataPacket & { id: number; email: string; name: string; role: "owner" | "editor" };
    const rows = await dbQuery<ActiveAdmin[]>("SELECT id, email, name, role FROM admins WHERE id = ? LIMIT 1", [id]);
    const active = rows[0];
    if (!active) return null;
    return { id: active.id, email: active.email, name: active.name, role: active.role };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function adminApiGuard() {
  const admin = await getCurrentAdmin();
  if (!admin) return Response.json({ error: "Sesi admin tidak valid. Silakan login kembali." }, { status: 401 });
  return null;
}
