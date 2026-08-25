import { query } from "@/lib/db/client";
import type { AuthAuditEvent } from "@/modules/auth/types";

export type RecordAuditEventInput = {
  userId: string | null;
  event: AuthAuditEvent;
  ipAddress: string | null;
  userAgent: string | null;
  metadata?: Record<string, unknown>;
};

export interface AuditLogRepository {
  record(input: RecordAuditEventInput): Promise<void>;
}

export const auditLogRepository: AuditLogRepository = {
  async record(input) {
    await query(
      `INSERT INTO auth_audit_log (user_id, event, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5)`,
      [input.userId, input.event, input.ipAddress, input.userAgent, input.metadata ?? {}],
    );
  },
};
