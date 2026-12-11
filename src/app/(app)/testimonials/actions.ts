"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  deleteTestimonial as removeTestimonial,
  saveTestimonial,
} from "@/lib/repo";
import { formNumber, formString } from "@/lib/forms";

export async function saveTestimonialAction(formData: FormData) {
  await requireUser();
  const id = formNumber(formData, "id");
  const name = formString(formData, "name", 200);
  const role = formString(formData, "role", 200);
  const quote = formString(formData, "quote", 5000);

  if (!name || !quote) {
    redirect(id ? `/testimonials?edit=${id}&error=required` : "/testimonials?error=required");
  }

  await saveTestimonial({ id: id ?? undefined, name, role, quote });
  revalidatePath("/");
  revalidatePath("/testimonials");
  redirect("/testimonials?saved=1");
}

export async function deleteTestimonialAction(formData: FormData) {
  await requireUser();
  const id = formNumber(formData, "id");
  if (id) await removeTestimonial(id);
  revalidatePath("/");
  revalidatePath("/testimonials");
  redirect("/testimonials?deleted=1");
}
