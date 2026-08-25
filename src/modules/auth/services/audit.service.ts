import { auditLogRepository, type AuditLogRepository } from "@/modules/auth/repositories/audit-log.repository";
import type { AuthAuditEvent, RequestMeta } from "@/modules/auth/types";

export function createAuditService(repository: AuditLogRepository = auditLogRepository) {
  return {
    /**
     * Records an auth event for observability (CLAUDE.md §25). Deliberately
     * never throws — a logging failure must not break the auth flow that
     * triggered it.
     */
    async record(
      event: AuthAuditEvent,
      userId: string | null,
      meta: RequestMeta,
      metadata?: Record<string, unknown>,
    ): Promise<void> {
      try {
        await repository.record({
          userId,
          event,
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
          metadata,
        });
      } catch (err) {
        console.error("Failed to record auth audit event", event, err);
      }
    },
  };
}

export const auditService = createAuditService();

export type AuditService = ReturnType<typeof createAuditService>;
