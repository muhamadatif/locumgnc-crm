"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { demoPassword, requireUser } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { formEmail, formString } from "@/lib/forms";
import { hashPassword, verifyPassword } from "@/lib/password";
import { findUserForLogin, updateUserPassword, updateUserProfile } from "@/lib/repo";

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const name = formString(formData, "name", 200);
  const email = formEmail(formData, "email");
  const phone = formString(formData, "phone", 60);

  if (!name || !email) redirect("/settings?error=required");

  try {
    await updateUserProfile(user.id, { name, email, phone });
  } catch {
    redirect("/settings?error=duplicate");
  }

  revalidatePath("/");
  revalidatePath("/settings");
  redirect("/settings?saved=profile");
}

export async function changePassword(formData: FormData) {
  const user = await requireUser();
  const current = formString(formData, "current", 200);
  const next = formString(formData, "next", 200);
  const confirm = formString(formData, "confirm", 200);

  if (next.length < 10) redirect("/settings?error=short");
  if (next !== confirm) redirect("/settings?error=mismatch");

  if (!dbConfigured) {
    if (current !== demoPassword) redirect("/settings?error=current");
    redirect("/settings?saved=password");
  }

  const account = await findUserForLogin(user.username);
  if (!account || !verifyPassword(current, account.passwordHash)) {
    redirect("/settings?error=current");
  }

  await updateUserPassword(user.id, hashPassword(next));
  redirect("/settings?saved=password");
}
