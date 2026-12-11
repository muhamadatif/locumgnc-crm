import { dbConfigured, execute } from "./db";

export type AuditEntry = {
  userId: number | null;
  action: string;
  entity: string;
  entityId?: number | null;
  detail?: Record<string, unknown>;
};

/**
 * Record a staff action. Auditing must never block the action itself, so a
 * failure is logged to the server console instead of being thrown.
 */
export async function recordAudit(entry: AuditEntry): Promise<void> {
  if (!dbConfigured) return;

  try {
    await execute(
      `INSERT INTO audit_log (user_id, action, entity, entity_id, detail)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [
        entry.userId,
        entry.action,
        entry.entity,
        entry.entityId ?? null,
        JSON.stringify(entry.detail ?? {}),
      ],
    );
  } catch (error) {
    console.error("[audit] Could not record activity", {
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      error,
    });
  }
}
