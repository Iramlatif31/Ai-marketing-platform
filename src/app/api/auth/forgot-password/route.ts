import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { parseOrThrow } from "@/lib/validation/zod";
import { forgotPasswordSchema } from "@/modules/auth/validators/auth.schemas";
import { passwordResetService } from "@/modules/auth/services/password-reset.service";
import { getRequestMeta } from "@/lib/http/request-meta";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const meta = getRequestMeta(req);
    const { email } = parseOrThrow(forgotPasswordSchema, await req.json());

    checkRateLimit(`forgot-password:${email.toLowerCase()}`, { max: 3, windowMs: 15 * 60_000 });
    checkRateLimit(`forgot-password:ip:${meta.ipAddress ?? "unknown"}`, { max: 10, windowMs: 15 * 60_000 });

    await passwordResetService.requestReset(email, meta);

    // Always a generic success — never reveals whether the email is registered.
    return apiSuccess({});
  } catch (err) {
    return apiErrorFromException(err);
  }
}
