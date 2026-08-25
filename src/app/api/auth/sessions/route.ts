import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { requireAuth } from "@/lib/http/with-auth";
import { sessionService } from "@/modules/auth/services/session.service";
import { getCurrentSessionId } from "@/lib/http/current-session";
import { toPublicSession } from "@/modules/auth/types";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await requireAuth(req);
    const [sessions, currentSessionId] = await Promise.all([
      sessionService.listActiveForUser(userId),
      getCurrentSessionId(req),
    ]);

    return apiSuccess({
      sessions: sessions.map((session) => toPublicSession(session, currentSessionId)),
    });
  } catch (err) {
    return apiErrorFromException(err);
  }
}
