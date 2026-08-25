import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { parseOrThrow } from "@/lib/validation/zod";
import { registerSchema } from "@/modules/auth/validators/auth.schemas";
import { authService } from "@/modules/auth/services/auth.service";
import { getRequestMeta } from "@/lib/http/request-meta";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const meta = getRequestMeta(req);
    checkRateLimit(`register:${meta.ipAddress ?? "unknown"}`, { max: 10, windowMs: 60 * 60_000 });

    const body = parseOrThrow(registerSchema, await req.json());
    const user = await authService.register(body, meta);
    return apiSuccess({ user }, { status: 201 });
  } catch (err) {
    return apiErrorFromException(err);
  }
}
