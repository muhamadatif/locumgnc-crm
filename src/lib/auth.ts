import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dbConfigured } from "./db";
import { getUserById } from "./repo";
import { readSessionValue, SESSION_COOKIE } from "./session";
import type { User } from "./types";

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const userId = readSessionValue(store.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  return getUserById(userId);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/?denied=1");
  return user;
}

/** In demo mode there is no database, so a fixed demo password is used. */
export const demoPassword = process.env.DEMO_PASSWORD?.trim() || "locum2026";

export function demoLoginEnabled(): boolean {
  return !dbConfigured;
}
