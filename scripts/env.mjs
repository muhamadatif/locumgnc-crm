import { config } from "dotenv";
import { resolve } from "node:path";

// `.env.local` wins, then `.env`. Mirrors Next.js.
config({ path: resolve(process.cwd(), ".env.local"), quiet: true });
config({ path: resolve(process.cwd(), ".env"), quiet: true });

export function required(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`\n  Missing ${name}. Add it to .env.local (see .env.example).\n`);
    process.exit(1);
  }
  return value;
}

export const databaseUrl = () => required("DATABASE_URL");
