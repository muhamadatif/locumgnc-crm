import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL?.trim();

export const dbConfigured = Boolean(connectionString);

declare global {
  // eslint-disable-next-line no-var
  var __locumPool: Pool | undefined;
}

export function pool(): Pool {
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add your Neon connection string to .env.local and restart the app.",
    );
  }

  if (!global.__locumPool) {
    global.__locumPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: connectionString.includes("sslmode=")
        ? undefined
        : connectionString.includes("neon.tech")
          ? { rejectUnauthorized: true }
          : undefined,
    });
  }

  return global.__locumPool;
}

export async function rows<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await pool().query(text, params);
  return result.rows as T[];
}

export async function one<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const result = await pool().query(text, params);
  return (result.rows[0] as T) ?? null;
}

export async function execute(
  text: string,
  params: unknown[] = [],
): Promise<number> {
  const result = await pool().query(text, params);
  return result.rowCount ?? 0;
}
