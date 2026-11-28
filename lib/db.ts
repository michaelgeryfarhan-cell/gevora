import mysql, {
  type Pool,
  type RowDataPacket,
  type ResultSetHeader,
} from "mysql2/promise";

let pool: Pool | null = null;

export function hasDatabaseConfig() {
  return Boolean(
    process.env.DB_HOST &&
    process.env.DB_USER &&
    process.env.DB_NAME
  );
}

export function getDb(): Pool {
  if (!hasDatabaseConfig()) {
    throw new Error(
      "MySQL belum dikonfigurasi. Lengkapi environment variables database."
    );
  }

  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME,

      // TLS untuk TiDB Cloud
      ssl:
        process.env.DB_SSL === "true"
          ? { minVersion: "TLSv1.2" }
          : undefined,

      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: "Z",
      charset: "utf8mb4",
    });
  }

  return pool;
}

export async function dbQuery<
  T extends RowDataPacket[]
>(
  sql: string,
  values: unknown[] = []
): Promise<T> {
  const [rows] = await getDb().execute<T>(
    sql,
    values as any[]
  );

  return rows;
}

export async function dbExecute(
  sql: string,
  values: unknown[] = []
) {
  const [result] = await getDb().execute<ResultSetHeader>(
    sql,
    values as any[]
  );

  return result;
}