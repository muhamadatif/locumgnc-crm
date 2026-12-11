"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { deleteReferral } from "@/lib/repo";

export async function deleteReferralAction(formData: FormData) {
  await requireUser();
  const id = Number(formData.get("id"));
  if (Number.isFinite(id)) await deleteReferral(id);
  revalidatePath("/");
  revalidatePath("/referrals");
  redirect("/referrals?deleted=1");
}
