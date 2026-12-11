"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { demoLoginEnabled, demoPassword } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { demoUsers } from "@/lib/demo";
import { hashPassword, needsRehash, verifyPassword } from "@/lib/password";
import { findUserForLogin, updateUserPassword } from "@/lib/repo";
import { createSessionValue, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { formString } from "@/lib/forms";
import { loginPath, safeNext } from "@/lib/safe-next";

export async function login(formData: FormData) {
  const identifier = formString(formData, "identifier", 254);
  const password = formString(formData, "password", 200);
  const next = safeNext(formData.get("next"));

  if (!identifier || !password) {
    redirect(loginPath("missing", next));
  }

  /* Demo mode: no database configured, sign in against the sample account. */
  if (!dbConfigured) {
    const match = demoUsers.find(
      (u) =>
        u.username.toLowerCase() === identifier.toLowerCase() ||
        u.email.toLowerCase() === identifier.toLowerCase(),
    );

    if (!match || password !== demoPassword) {
      redirect(loginPath("invalid", next));
    }

    const store = await cookies();
    store.set(SESSION_COOKIE, createSessionValue(match.id), sessionCookieOptions);
    redirect(next ?? "/");
  }

  const user = await findUserForLogin(identifier);
  if (!user || user.status === "disabled" || !verifyPassword(password, user.passwordHash)) {
    redirect(loginPath("invalid", next));
  }

  /* Upgrade imported legacy hashes and the old demo password on first sign-in. */
  if (needsRehash(user.passwordHash)) {
    await updateUserPassword(user.id, hashPassword(password));
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionValue(user.id), sessionCookieOptions);
  redirect(next ?? "/");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}
