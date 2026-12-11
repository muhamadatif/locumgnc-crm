"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { deleteContent as removeContent, saveContent } from "@/lib/repo";
import { formNumber, formString } from "@/lib/forms";
import type { ContentBlock } from "@/lib/types";

function typeFrom(value: string): ContentBlock["type"] {
  return value === "clients" ? "clients" : "candidate";
}

export async function saveContentAction(formData: FormData) {
  await requireUser();
  const type = typeFrom(formString(formData, "type", 20));
  const id = formNumber(formData, "id");
  const title = formString(formData, "title", 300);
  const body = formString(formData, "body", 100_000);

  if (!title) {
    redirect(`/content?type=${type}${id ? `&edit=${id}` : ""}&error=required`);
  }

  await saveContent({ id: id ?? undefined, title, body, type });
  revalidatePath("/content");
  redirect(`/content?type=${type}&saved=1`);
}

export async function deleteContentAction(formData: FormData) {
  await requireUser();
  const id = formNumber(formData, "id");
  const type = typeFrom(formString(formData, "type", 20));
  if (id) await removeContent(id);
  revalidatePath("/content");
  redirect(`/content?type=${type}&deleted=1`);
}
