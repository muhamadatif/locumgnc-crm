import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password.normalize("NFKC"), salt, KEY_LENGTH);
  return `scrypt:${salt}:${key.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (stored.startsWith("legacy:")) {
    return legacyHash(password) === stored.slice("legacy:".length);
  }

  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const [, salt, hash] = parts;
  try {
    const key = scryptSync(password.normalize("NFKC"), salt, KEY_LENGTH);
    const expected = Buffer.from(hash, "hex");
    if (expected.length !== key.length) return false;
    return timingSafeEqual(key, expected);
  } catch {
    return false;
  }
}

/**
 * Reproduces the old PHP login hash exactly:
 *   md5(password), then md5() 200 more times, then strip 2 d e 0 1 3 4 5 6.
 * Used only to verify imported admin accounts on their first sign-in.
 */
export function legacyHash(password: string): string {
  let value = createHash("md5").update(password).digest("hex");
  for (let i = 0; i < 200; i += 1) {
    value = createHash("md5").update(value).digest("hex");
  }
  return value.replace(/[2de013456]/g, "");
}

export function needsRehash(stored: string): boolean {
  return !stored.startsWith("scrypt:");
}
