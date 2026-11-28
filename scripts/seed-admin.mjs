
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

if (!process.env.DB_HOST) {
  dotenv.config({ path: ".env" });
}

import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const required = [
  "DB_HOST",
  "DB_PORT",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
  "ADMIN_NAME",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
];

const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  console.error(`Konfigurasi belum lengkap: ${missing.join(", ")}`);
  process.exit(1);
}

if (process.env.DB_SSL !== "true") {
  console.error("DB_SSL harus bernilai true untuk koneksi TiDB Cloud.");
  process.exit(1);
}

const password = process.env.ADMIN_PASSWORD;

if (password.length < 12) {
  console.error("ADMIN_PASSWORD minimal 12 karakter.");
  process.exit(1);
}

let connection;

try {
  connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
      minVersion: "TLSv1.2",
    },
    charset: "utf8mb4",
    connectTimeout: 15000,
  });

  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const name = process.env.ADMIN_NAME.trim();

  const passwordHash = await bcrypt.hash(password, 12);

  const [existing] = await connection.execute(
    "SELECT id FROM admins WHERE email = ? LIMIT 1",
    [email]
  );

  if (existing.length) {
    console.log(`Admin ${email} sudah ada. Tidak ada perubahan.`);
  } else {
    await connection.execute(
      "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, 'owner')",
      [name, email, passwordHash]
    );

    console.log(`Admin owner berhasil dibuat: ${email}`);
  }
} catch (error) {
  console.error(
    "Gagal membuat admin:",
    error instanceof Error ? error.message : error
  );
  process.exitCode = 1;
} finally {
  if (connection) {
    await connection.end();
  }
}
