import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import pg from "pg";
import { databaseUrl } from "./env.mjs";

const { Pool } = pg;

const pool = new Pool({
  connectionString: databaseUrl(),
  max: 1,
  ssl: process.env.DATABASE_URL.includes("neon.tech")
    ? { rejectUnauthorized: true }
    : undefined,
});

try {
  const sql = await readFile(resolve(process.cwd(), "db/schema.sql"), "utf8");
  console.log("Applying db/schema.sql …");
  await pool.query(sql);

  const { rows } = await pool.query(
    `select table_name
       from information_schema.tables
      where table_schema = 'public'
      order by table_name`,
  );
  console.log(`Done. ${rows.length} tables ready:`);
  console.log(rows.map((r) => `  - ${r.table_name}`).join("\n"));
} catch (error) {
  console.error("\nSchema failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
