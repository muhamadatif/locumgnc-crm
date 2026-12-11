import { randomBytes, scryptSync } from "node:crypto";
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

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password.normalize("NFKC"), salt, 64);
  return `scrypt:${salt}:${key.toString("hex")}`;
}

const name = process.env.ADMIN_NAME?.trim() || "Locum GNC Admin";
const email = (process.env.ADMIN_EMAIL?.trim() || "admin@locumgnc.co.uk").toLowerCase();
const username = (process.env.ADMIN_USERNAME?.trim() || "admin").toLowerCase();
const password = process.env.ADMIN_PASSWORD?.trim() || "";

const taxonomy = {
  category: [
    "Primary Care",
    "Secondary Care",
    "Urgent Care",
    "Community & Mental Health",
    "Corporate Health",
  ],
  location: [
    "London",
    "Manchester",
    "Birmingham",
    "Leeds",
    "Liverpool",
    "Bristol",
    "Sheffield",
    "Watford",
    "Remote / Hybrid",
  ],
  position: [
    "GP",
    "Practice Nurse",
    "Advanced Nurse Practitioner",
    "Consultant",
    "Healthcare Assistant",
    "Pharmacist",
    "Registrar",
  ],
};

try {
  if (!password) {
    console.error("\n  ADMIN_PASSWORD is not set. Add it to .env.local, then re-run.\n");
    process.exit(1);
  }

  const existing = await pool.query(
    `select id from users where lower(username) = lower($1) or lower(email) = lower($2) limit 1`,
    [username, email],
  );

  if (existing.rowCount) {
    console.log(`Admin "${username}" already exists — left unchanged.`);
  } else {
    await pool.query(
      `insert into users (name, email, username, password_hash, role, status)
       values ($1, $2, $3, $4, 'admin', 'active')`,
      [name, email, username, hashPassword(password)],
    );
    console.log(`Created admin "${username}" <${email}>.`);
  }

  if (password === "ChangeMe123!") {
    console.warn("  Warning: you are using the example password. Change it after first sign-in.");
  }

  let added = 0;
  for (const [type, labels] of Object.entries(taxonomy)) {
    for (const label of labels) {
      const result = await pool.query(
        `insert into taxonomy (label, type)
         select $1, $2
          where not exists (
            select 1 from taxonomy where type = $2 and lower(label) = lower($1)
          )`,
        [label, type],
      );
      added += result.rowCount;
    }
  }
  console.log(`Taxonomy: ${added} new entries (categories, locations, positions).`);
  console.log("\nSeed complete. Sign in at /login.\n");
} catch (error) {
  console.error("\nSeed failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
