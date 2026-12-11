"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createJob, deleteJob, getJob, updateJob } from "@/lib/repo";
import { formDate, formNumber, formString } from "@/lib/forms";

function refresh(id?: number) {
  revalidatePath("/");
  revalidatePath("/jobs");
  if (id) revalidatePath(`/jobs/${id}`);
}

export async function saveJob(formData: FormData) {
  await requireUser();

  const id = formNumber(formData, "id");
  const title = formString(formData, "title", 300);
  if (!title) {
    redirect(id ? `/jobs/${id}/edit?error=title` : "/jobs/new?error=title");
  }

  const status = formString(formData, "status", 20);
  const input = {
    title,
    description: formString(formData, "description", 200_000),
    categoryId: formNumber(formData, "categoryId"),
    locationId: formNumber(formData, "locationId"),
    positionId: formNumber(formData, "positionId"),
    jobDate: formDate(formData, "jobDate"),
    status: ["open", "closed", "draft"].includes(status) ? status : "open",
  };

  if (id) {
    await updateJob(id, input);
    refresh(id);
    redirect(`/jobs/${id}?saved=1`);
  }

  const newId = await createJob(input);
  refresh(newId);
  redirect(`/jobs/${newId}?created=1`);
}

export async function deleteJobAction(formData: FormData) {
  await requireUser();
  const id = Number(formData.get("id"));
  if (Number.isFinite(id)) await deleteJob(id);
  revalidatePath("/");
  revalidatePath("/jobs");
  redirect("/jobs?deleted=1");
}

export async function toggleJobStatus(formData: FormData) {
  await requireUser();
  const id = Number(formData.get("id"));
  const status = formString(formData, "status", 20);
  if (!Number.isFinite(id) || !["open", "closed", "draft"].includes(status)) return;

  const job = await getJob(id);
  if (!job) return;

  await updateJob(id, {
    title: job.title,
    description: job.description,
    categoryId: job.categoryId,
    locationId: job.locationId,
    positionId: job.positionId,
    jobDate: job.jobDate,
    status,
  });
  refresh(id);
}
