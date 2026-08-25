import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { parseOrThrow } from "@/lib/validation/zod";
import { resetPasswordSchema } from "@/modules/auth/validators/auth.schemas";
import { passwordResetService } from "@/modules/auth/services/password-reset.service";
import { getRequestMeta } from "@/lib/http/request-meta";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const meta = getRequestMeta(req);
    checkRateLimit(`reset-password:ip:${meta.ipAddress ?? "unknown"}`, { max: 10, windowMs: 15 * 60_000 });

    const { token, password } = parseOrThrow(resetPasswordSchema, await req.json());
    await passwordResetService.resetPassword(token, password, meta);

    return apiSuccess({});
  } catch (err) {
    return apiErrorFromException(err);
  }
}
