import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { parseOrThrow } from "@/lib/validation/zod";
import { changePasswordSchema } from "@/modules/auth/validators/auth.schemas";
import { authService } from "@/modules/auth/services/auth.service";
import { requireAuth } from "@/lib/http/with-auth";
import { getRequestMeta } from "@/lib/http/request-meta";
import { getCurrentSessionId } from "@/lib/http/current-session";
import { assertSameOriginRequest } from "@/lib/http/csrf";

export async function POST(req: NextRequest) {
  try {
    assertSameOriginRequest(req);

    const { userId } = await requireAuth(req);
    const { currentPassword, newPassword } = parseOrThrow(changePasswordSchema, await req.json());
    const currentSessionId = await getCurrentSessionId(req);

    await authService.changePassword(
      userId,
      { currentPassword, newPassword },
      getRequestMeta(req),
      currentSessionId,
    );

    return apiSuccess({});
  } catch (err) {
    return apiErrorFromException(err);
  }
}
