"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createTaxonomy, deleteTaxonomy, listTaxonomy, updateTaxonomy } from "@/lib/repo";
import { formNumber, formString } from "@/lib/forms";
import type { TaxonomyType } from "@/lib/types";

const paths: Record<string, string> = {
  category: "/categories",
  location: "/locations",
  position: "/positions",
};

function pathFor(type: string): string {
  return paths[type] ?? "/categories";
}

function typeFrom(value: string): TaxonomyType | null {
  return value === "category" || value === "location" || value === "position"
    ? value
    : null;
}

export async function addTaxonomy(formData: FormData) {
  await requireUser();
  const type = typeFrom(formString(formData, "type", 20));
  const label = formString(formData, "label", 200);
  if (!type || !label) redirect(pathFor(type ?? "category"));

  const existing = await listTaxonomy(type);
  if (existing.some((item) => item.label.toLowerCase() === label.toLowerCase())) {
    redirect(`${pathFor(type)}?error=duplicate`);
  }

  await createTaxonomy(label, type);
  revalidatePath("/");
  revalidatePath("/jobs");
  revalidatePath(pathFor(type));
  redirect(`${pathFor(type)}?added=1`);
}

export async function renameTaxonomy(formData: FormData) {
  await requireUser();
  const id = formNumber(formData, "id");
  const type = typeFrom(formString(formData, "type", 20));
  const label = formString(formData, "label", 200);
  if (!id || !type || !label) redirect(pathFor(type ?? "category"));

  await updateTaxonomy(id, label);
  revalidatePath("/jobs");
  revalidatePath(pathFor(type));
  redirect(`${pathFor(type)}?saved=1`);
}

export async function deleteTaxonomyAction(formData: FormData) {
  await requireUser();
  const id = formNumber(formData, "id");
  const type = typeFrom(formString(formData, "type", 20));
  if (!id || !type) redirect("/categories");

  await deleteTaxonomy(id);
  revalidatePath("/jobs");
  revalidatePath(pathFor(type));
  redirect(`${pathFor(type)}?deleted=1`);
}
