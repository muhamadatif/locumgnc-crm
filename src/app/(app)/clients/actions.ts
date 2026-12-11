"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { deleteRegistration } from "@/lib/repo";

const ALLOWED_RETURN_TO = new Set(["/candidates", "/organisations", "/enquiries", "/clients"]);

export async function deleteRegistrationAction(formData: FormData) {
  await requireUser();
  const id = Number(formData.get("id"));
  const returnToRaw = String(formData.get("returnTo") ?? "/candidates");
  const returnTo = ALLOWED_RETURN_TO.has(returnToRaw) ? returnToRaw : "/candidates";

  if (Number.isFinite(id)) await deleteRegistration(id);

  revalidatePath("/");
  revalidatePath("/candidates");
  revalidatePath("/organisations");
  revalidatePath("/enquiries");
  revalidatePath("/clients");
  redirect(`${returnTo}?deleted=1`);
}
