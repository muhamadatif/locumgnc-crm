import mysql from "mysql2/promise";
import pg from "pg";
import { databaseUrl, required } from "./env.mjs";

/**
 * One-off import of the legacy GoDaddy MySQL CRM into Neon/Postgres.
 *
 * Run it once against a copy of the live database before cutover, then again
 * immediately before switching over (it is idempotent — records are matched on
 * their legacy ids and updated in place).
 *
 *   npm run db:import
 *
 * Reads MYSQL_* and DATABASE_URL from .env.local.
 */

const { Pool } = pg;

const legacyBase = (
  process.env.LEGACY_ASSET_BASE?.trim() || "https://www.locumgnc.co.uk/web_cms/"
).replace(/\/?$/, "/");

function assetUrl(value) {
  const path = String(value ?? "").trim();
  if (!path || path === "images/" || path === "/") return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${legacyBase}${path.replace(/^\/+/, "")}`;
}

function dateOrNull(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function text(value, max = 100_000) {
  return String(value ?? "").slice(0, max);
}

const mysqlConfig = {
  host: process.env.MYSQL_HOST?.trim() || "localhost",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: required("MYSQL_USER"),
  password: required("MYSQL_PASSWORD"),
  database: process.env.MYSQL_DATABASE?.trim() || "locumgnc_db",
  dateStrings: false,
  supportBigNumbers: true,
};

const pgPool = new Pool({
  connectionString: databaseUrl(),
  max: 2,
  ssl: process.env.DATABASE_URL.includes("neon.tech")
    ? { rejectUnauthorized: true }
    : undefined,
});

let mysqlConn;
let runId;
const counts = {};

async function tableExists(client, name) {
  const [rows] = await client.query(
    `select table_name from information_schema.tables
      where table_schema = database() and table_name = ?`,
    [name],
  );
  return rows.length > 0;
}

async function selectAll(client, table, orderBy = "id") {
  if (!(await tableExists(client, table))) return [];
  const [rows] = await client.query(`select * from \`${table}\` order by \`${orderBy}\``);
  return rows;
}

async function importTaxonomy(client) {
  const rows = await selectAll(client, "award_area");
  const typeMap = { ra: "category", loc: "location", postype: "position" };
  let imported = 0;

  for (const row of rows) {
    const type = typeMap[String(row.type ?? "").trim()];
    if (!type || !row.areas) continue;

    await pgPool.query(
      `insert into taxonomy (legacy_id, label, type)
       values ($1, $2, $3)
       on conflict (legacy_id) where legacy_id is not null
       do update set label = excluded.label, type = excluded.type, updated_at = now()`,
      [Number(row.id), text(row.areas, 300), type],
    );
    imported += 1;
  }

  counts.taxonomy = imported;
}

async function importUsers(client) {
  const rows = await selectAll(client, "admin");
  let imported = 0;

  for (const row of rows) {
    const email = text(row.email, 254) || `legacy-${row.id}@locumgnc.co.uk`;
    const username = text(row.user_name, 100) || `legacy-${row.id}`;

    await pgPool.query(
      `insert into users (legacy_id, name, email, username, password_hash, role, status, phone)
       values ($1, $2, $3, $4, $5, 'admin', $6, $7)
       on conflict (legacy_id) where legacy_id is not null
       do update set name = excluded.name, email = excluded.email,
                     username = excluded.username, phone = excluded.phone`,
      [
        Number(row.id),
        text(row.Name, 200),
        email,
        username,
        `legacy:${text(row.password, 200)}`,
        String(row.status ?? "").toLowerCase() === "disabled" ? "disabled" : "active",
        text(row.cell, 60),
      ],
    );
    imported += 1;
  }

  counts.users = imported;
}

async function importJobs(client) {
  const rows = await selectAll(client, "data");

  const taxonomyRows = await pgPool.query(`select id, legacy_id, type from taxonomy`);
  const byLegacy = new Map(
    taxonomyRows.rows.map((r) => [`${r.type}:${r.legacy_id}`, Number(r.id)]),
  );

  let imported = 0;
  for (const row of rows) {
    const title = text(row.demand, 300).trim();
    if (!title && !text(row.message, 1000).trim()) continue;

    await pgPool.query(
      `insert into jobs
         (legacy_id, title, description, picture, category_id, location_id, position_id, job_date, status)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       on conflict (legacy_id) where legacy_id is not null
       do update set title = excluded.title, description = excluded.description,
                     picture = excluded.picture, category_id = excluded.category_id,
                     location_id = excluded.location_id, position_id = excluded.position_id,
                     job_date = excluded.job_date, status = excluded.status, updated_at = now()`,
      [
        Number(row.id),
        title || "Untitled vacancy",
        text(row.message, 200_000),
        assetUrl(row.file_path) || null,
        byLegacy.get(`category:${row.type}`) ?? null,
        byLegacy.get(`location:${row.area}`) ?? null,
        byLegacy.get(`position:${row.position}`) ?? null,
        dateOrNull(row.date),
        String(row.status ?? "").toLowerCase() === "closed" ? "closed" : "open",
      ],
    );
    imported += 1;
  }

  counts.jobs = imported;
}

async function importRegister(client) {
  const rows = await selectAll(client, "register");
  let imported = 0;

  for (const row of rows) {
    const rawType = String(row.type ?? "").trim().toLowerCase();
    const type = ["apply", "register", "client", "enquiry"].includes(rawType)
      ? rawType
      : "register";

    await pgPool.query(
      `insert into applications
         (legacy_id, legacy_source, name, email, phone, position, cv_url, message, type,
          status, submitted_at)
       values ($1, 'register', $2, $3, $4, $5, $6, $7, $8, 'new', $9)
       on conflict (legacy_source, legacy_id) where legacy_id is not null
       do update set name = excluded.name, email = excluded.email, phone = excluded.phone,
                     position = excluded.position, cv_url = excluded.cv_url,
                     message = excluded.message, type = excluded.type, updated_at = now()`,
      [
        Number(row.id),
        text(row.name, 300),
        text(row.email, 254),
        text(row.mobile, 60),
        text(row.intrest, 300),
        assetUrl(row.cv),
        text(row.message, 20_000),
        type,
        dateOrNull(row.submitted_at) ?? new Date(),
      ],
    );
    imported += 1;
  }

  counts.register = imported;
}

async function importDecisions(client, table, status, dateColumn) {
  const rows = await selectAll(client, table, "id");
  let imported = 0;

  for (const row of rows) {
    const decidedAt = dateOrNull(row[dateColumn]) ?? new Date();

    await pgPool.query(
      `insert into applications
         (legacy_id, legacy_source, original_id, name, email, phone, position, cv_url,
          message, type, status, decision_reason, submitted_at, decided_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'apply', $10, $11, $12, $12)
       on conflict (legacy_source, legacy_id) where legacy_id is not null
       do update set status = excluded.status, decision_reason = excluded.decision_reason,
                     decided_at = excluded.decided_at, updated_at = now()`,
      [
        Number(row.id),
        table,
        row.original_id ? Number(row.original_id) : null,
        text(row.name, 300),
        text(row.email, 254),
        text(row.mobile, 60),
        text(row.intrest, 300),
        assetUrl(row.cv),
        text(row.message, 20_000),
        status,
        status === "rejected" ? text(row.reason, 2000) || null : null,
        decidedAt,
      ],
    );
    imported += 1;
  }

  counts[table] = imported;
}

async function importReferrals(client) {
  const rows = await selectAll(client, "refer");
  let imported = 0;

  for (const row of rows) {
    await pgPool.query(
      `insert into referrals
         (legacy_id, your_name, friend_name, your_email, friend_email, your_phone,
          friend_phone, position, cv_url, message)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       on conflict (legacy_id) where legacy_id is not null
       do update set your_name = excluded.your_name, friend_name = excluded.friend_name,
                     your_email = excluded.your_email, friend_email = excluded.friend_email,
                     your_phone = excluded.your_phone, friend_phone = excluded.friend_phone,
                     position = excluded.position, cv_url = excluded.cv_url,
                     message = excluded.message`,
      [
        Number(row.id),
        text(row.yname, 300),
        text(row.fname, 300),
        text(row.yemail, 254),
        text(row.femail, 254),
        text(row.yphone, 60),
        text(row.fphone, 60),
        text(row.intrest, 300),
        assetUrl(row.cv),
        text(row.message, 5000),
      ],
    );
    imported += 1;
  }

  counts.referrals = imported;
}

async function importTestimonials(client) {
  const rows = await selectAll(client, "testno");
  let imported = 0;

  for (const row of rows) {
    await pgPool.query(
      `insert into testimonials (legacy_id, name, role, quote, picture)
       values ($1, $2, $3, $4, $5)
       on conflict (legacy_id) where legacy_id is not null
       do update set name = excluded.name, role = excluded.role,
                     quote = excluded.quote, picture = excluded.picture, updated_at = now()`,
      [
        Number(row.id),
        text(row.name, 300),
        text(row.desig, 300),
        text(row.descri, 50_000),
        assetUrl(row.pics) || null,
      ],
    );
    imported += 1;
  }

  counts.testimonials = imported;
}

async function dedupe() {
  // The old CRM showed one row per candidate + role. Keep the newest copy.
  const duplicateRegister = await pgPool.query(
    `delete from applications a
      using applications b
      where a.legacy_source = 'register'
        and b.legacy_source = 'register'
        and a.type = 'apply' and b.type = 'apply'
        and lower(a.email) = lower(b.email)
        and lower(a.position) = lower(b.position)
        and a.id < b.id`,
  );

  // Decisions live in separate tables; drop the matching "new" copy.
  const decidedCopies = await pgPool.query(
    `delete from applications a
      using applications d
      where a.legacy_source = 'register'
        and a.type = 'apply' and a.status = 'new'
        and d.status in ('accepted', 'rejected')
        and lower(a.email) = lower(d.email)
        and lower(a.position) = lower(d.position)`,
  );

  counts.removed_duplicates = duplicateRegister.rowCount + decidedCopies.rowCount;
}

try {
  console.log("Connecting to MySQL …");
  mysqlConn = await mysql.createConnection(mysqlConfig);

  const [{ db }] = (await mysqlConn.query("select database() as db"))[0];
  console.log(`  source database: ${db}`);
  console.log("Connecting to Neon/Postgres …");
  await pgPool.query("select 1");

  const run = await pgPool.query(
    `insert into import_runs (source, status) values ('mysql', 'running') returning id`,
  );
  runId = run.rows[0].id;

  console.log("Importing admin users …");
  await importUsers(mysqlConn);
  console.log("Importing job categories, locations and positions …");
  await importTaxonomy(mysqlConn);
  console.log("Importing jobs …");
  await importJobs(mysqlConn);
  console.log("Importing applications and registrations …");
  await importRegister(mysqlConn);
  console.log("Importing accepted applications …");
  await importDecisions(mysqlConn, "accepted_applications", "accepted", "accepted_at");
  console.log("Importing rejected applications …");
  await importDecisions(mysqlConn, "rejected_applications", "rejected", "rejected_at");
  console.log("Importing referrals …");
  await importReferrals(mysqlConn);
  console.log("Importing testimonials …");
  await importTestimonials(mysqlConn);
  console.log("Removing duplicate application rows …");
  await dedupe();

  await pgPool.query(
    `update import_runs set status = 'done', counts = $1, finished_at = now() where id = $2`,
    [counts, runId],
  );

  console.log("\nImport complete:");
  for (const [table, count] of Object.entries(counts)) {
    console.log(`  ${table.padEnd(22)} ${count}`);
  }
  console.log("\nVerify totals in the CRM, then take a database backup before cutover.\n");
} catch (error) {
  console.error("\nImport failed:", error.message);
  if (runId) {
    await pgPool
      .query(
        `update import_runs set status = 'failed', counts = $1, finished_at = now() where id = $2`,
        [counts, runId],
      )
      .catch(() => {});
  }
  process.exitCode = 1;
} finally {
  await mysqlConn?.end().catch(() => {});
  await pgPool.end().catch(() => {});
}
