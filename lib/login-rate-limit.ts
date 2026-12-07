import { createHmac } from "node:crypto";
import type { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db";

const WINDOW_MINUTES = 15;
const IP_LIMIT = 20;
const ACCOUNT_LIMIT = 8;

type RateLimitRow = RowDataPacket & {
  attempts: number;
  retry_after_seconds: number;
};

export type LoginRateLimitKey = {
  hash: string;
  limit: number;
};

function hashKey(value: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET wajib diisi dengan minimal 32 karakter.");
  }

  return createHmac("sha256", secret).update(value).digest("hex");
}

export function getLoginRateLimitKeys(request: Request, email: string): LoginRateLimitKey[] {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = request.headers.get("x-real-ip")?.trim() || forwardedFor || "";
  const keys: LoginRateLimitKey[] = [];

  if (ip) {
    keys.push({ hash: hashKey(`login-ip:${ip}`), limit: IP_LIMIT });
  }

  // Also limit attempts per account and IP so rotating email addresses cannot
  // bypass the account-specific threshold. No raw IP or email is stored.
  keys.push({ hash: hashKey(`login-account:${ip || "unknown"}:${email}`), limit: ACCOUNT_LIMIT });
  return keys;
}

export async function checkLoginRateLimit(keys: LoginRateLimitKey[]) {
  let retryAfter = 0;

  for (const key of keys) {
    const rows = await dbQuery<RateLimitRow[]>(
      `SELECT attempts,
        GREATEST(1, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), DATE_ADD(window_started_at, INTERVAL ${WINDOW_MINUTES} MINUTE))) AS retry_after_seconds
       FROM login_rate_limits
       WHERE key_hash = ?
         AND window_started_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${WINDOW_MINUTES} MINUTE)
       LIMIT 1`,
      [key.hash],
    );

    const row = rows[0];
    if (row && Number(row.attempts) >= key.limit) {
      retryAfter = Math.max(retryAfter, Number(row.retry_after_seconds) || 1);
    }
  }

  return { blocked: retryAfter > 0, retryAfter };
}

export async function recordFailedLogin(keys: LoginRateLimitKey[]) {
  let retryAfter = 0;

  for (const key of keys) {
    await dbExecute(
      `INSERT INTO login_rate_limits (key_hash, attempts, window_started_at, updated_at)
       VALUES (?, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         attempts = IF(window_started_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${WINDOW_MINUTES} MINUTE), 1, attempts + 1),
         window_started_at = IF(window_started_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${WINDOW_MINUTES} MINUTE), UTC_TIMESTAMP(), window_started_at),
         updated_at = UTC_TIMESTAMP()`,
      [key.hash],
    );

    const rows = await dbQuery<RateLimitRow[]>(
      `SELECT attempts,
        GREATEST(1, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), DATE_ADD(window_started_at, INTERVAL ${WINDOW_MINUTES} MINUTE))) AS retry_after_seconds
       FROM login_rate_limits WHERE key_hash = ? LIMIT 1`,
      [key.hash],
    );

    const row = rows[0];
    if (row && Number(row.attempts) >= key.limit) {
      retryAfter = Math.max(retryAfter, Number(row.retry_after_seconds) || 1);
    }
  }

  // Expired entries are not needed; this indexed cleanup keeps the table bounded.
  await dbExecute(
    "DELETE FROM login_rate_limits WHERE updated_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)",
  );

  return { blocked: retryAfter > 0, retryAfter };
}

export async function clearLoginRateLimit(keys: LoginRateLimitKey[]) {
  if (!keys.length) return;
  await dbExecute(
    `DELETE FROM login_rate_limits WHERE key_hash IN (${keys.map(() => "?").join(", ")})`,
    keys.map((key) => key.hash),
  );
}
