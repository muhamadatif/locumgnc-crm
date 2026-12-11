"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { decideApplication, deleteApplication, reopenApplication } from "@/lib/repo";
import { requireUser } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { sendAcceptanceEmail, sendRejectionEmail } from "@/lib/mail";
import { formString } from "@/lib/forms";

function refresh() {
  revalidatePath("/");
  revalidatePath("/applications");
}

export async function acceptApplication(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const application = await decideApplication(id, "accepted", null, user.id);
  if (!application) return;

  await recordAudit({
    userId: user.id,
    action: "application.accepted",
    entity: "application",
    entityId: id,
    detail: { name: application.name, position: application.position },
  });

  await sendAcceptanceEmail(application);
  refresh();
}

export async function rejectApplication(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const reason = formString(formData, "reason", 1000) || null;
  const application = await decideApplication(id, "rejected", reason, user.id);
  if (!application) return;

  await recordAudit({
    userId: user.id,
    action: "application.rejected",
    entity: "application",
    entityId: id,
    detail: { name: application.name, position: application.position, reason },
  });

  await sendRejectionEmail(application);
  refresh();
}

export async function reopenApplicationAction(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  await reopenApplication(id);

  await recordAudit({
    userId: user.id,
    action: "application.reopened",
    entity: "application",
    entityId: id,
  });

  refresh();
}

export async function deleteApplicationAction(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  await deleteApplication(id);

  await recordAudit({
    userId: user.id,
    action: "application.deleted",
    entity: "application",
    entityId: id,
  });

  refresh();
  redirect("/applications");
}

export async function searchApplications(formData: FormData) {
  const q = formString(formData, "q", 200);
  redirect(q ? `/applications?q=${encodeURIComponent(q)}` : "/applications");
}
