"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import {
  createUser,
  deleteUser,
  setUserStatus,
  updateUserPassword,
  updateUserRole,
} from "@/lib/repo";
import { formEmail, formNumber, formString } from "@/lib/forms";
import type { Role } from "@/lib/types";

function roleFrom(value: string): Role {
  return value === "admin" || value === "consultant" ? value : "viewer";
}

export async function createTeamUser(formData: FormData) {
  await requireAdmin();
  const name = formString(formData, "name", 200);
  const email = formEmail(formData, "email");
  const username = formString(formData, "username", 100).toLowerCase();
  const role = roleFrom(formString(formData, "role", 20));
  const password = formString(formData, "password", 200);

  if (!name || !email || !username || password.length < 10) {
    redirect("/users?error=required");
  }

  try {
    await createUser({ name, email, username, role, passwordHash: hashPassword(password) });
  } catch {
    redirect("/users?error=duplicate");
  }

  revalidatePath("/users");
  redirect("/users?added=1");
}

export async function changeRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formNumber(formData, "id");
  const role = roleFrom(formString(formData, "role", 20));
  if (!id || id === admin.id) redirect("/users?error=self");

  await updateUserRole(id, role);
  revalidatePath("/users");
  redirect("/users?saved=1");
}

export async function toggleUserStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formNumber(formData, "id");
  const status = formString(formData, "status", 20) === "disabled" ? "disabled" : "active";
  if (!id || id === admin.id) redirect("/users?error=self");

  await setUserStatus(id, status);
  revalidatePath("/users");
  redirect("/users?saved=1");
}

export async function resetUserPasswordAction(formData: FormData) {
  await requireAdmin();
  const id = formNumber(formData, "id");
  const password = formString(formData, "password", 200);
  if (!id || password.length < 10) redirect("/users?error=password");

  await updateUserPassword(id, hashPassword(password));
  revalidatePath("/users");
  redirect("/users?saved=1");
}

export async function deleteTeamUserAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formNumber(formData, "id");
  if (!id || id === admin.id) redirect("/users?error=self");

  await deleteUser(id);
  revalidatePath("/users");
  redirect("/users?deleted=1");
}
