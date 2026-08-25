import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { requireAuth } from "@/lib/http/with-auth";
import { assertSameOriginRequest } from "@/lib/http/csrf";
import { sessionService } from "@/modules/auth/services/session.service";
import { auditService } from "@/modules/auth/services/audit.service";
import { getRequestMeta } from "@/lib/http/request-meta";
import { SessionNotFoundError } from "@/modules/auth/errors";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginRequest(req);

    const { userId } = await requireAuth(req);
    const { id } = await params;

    const session = await sessionService.findById(id);
    if (!session || session.userId !== userId) {
      // Same response whether the session doesn't exist or belongs to someone
      // else — don't confirm the existence of another user's session id.
      throw new SessionNotFoundError();
    }

    await sessionService.revoke(id);
    await auditService.record("session_revoked", userId, getRequestMeta(req));

    return apiSuccess({});
  } catch (err) {
    return apiErrorFromException(err);
  }
}
