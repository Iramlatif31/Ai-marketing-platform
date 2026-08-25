import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { parseOrThrow } from "@/lib/validation/zod";
import { verifyEmailSchema } from "@/modules/auth/validators/auth.schemas";
import { verificationService } from "@/modules/auth/services/verification.service";
import { getRequestMeta } from "@/lib/http/request-meta";

export async function POST(req: NextRequest) {
  try {
    const { token } = parseOrThrow(verifyEmailSchema, await req.json());
    await verificationService.verify(token, getRequestMeta(req));
    return apiSuccess({});
  } catch (err) {
    return apiErrorFromException(err);
  }
}
