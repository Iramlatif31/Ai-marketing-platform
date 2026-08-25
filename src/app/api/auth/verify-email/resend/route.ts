import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { parseOrThrow } from "@/lib/validation/zod";
import { resendVerificationSchema } from "@/modules/auth/validators/auth.schemas";
import { verificationService } from "@/modules/auth/services/verification.service";
import { getRequestMeta } from "@/lib/http/request-meta";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const meta = getRequestMeta(req);
    const { email } = parseOrThrow(resendVerificationSchema, await req.json());

    checkRateLimit(`verify-resend:${email.toLowerCase()}`, { max: 3, windowMs: 15 * 60_000 });
    checkRateLimit(`verify-resend:ip:${meta.ipAddress ?? "unknown"}`, { max: 10, windowMs: 15 * 60_000 });

    await verificationService.requestResend(email, meta);

    // Always a generic success — never reveals whether the email is registered or already verified.
    return apiSuccess({});
  } catch (err) {
    return apiErrorFromException(err);
  }
}
