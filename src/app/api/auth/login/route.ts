import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { parseOrThrow } from "@/lib/validation/zod";
import { loginSchema } from "@/modules/auth/validators/auth.schemas";
import { authService } from "@/modules/auth/services/auth.service";
import { getRequestMeta } from "@/lib/http/request-meta";
import { accessTokenCookie, refreshTokenCookie } from "@/lib/http/cookies";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const meta = getRequestMeta(req);
    const body = parseOrThrow(loginSchema, await req.json());

    checkRateLimit(`login:ip:${meta.ipAddress ?? "unknown"}`, { max: 20, windowMs: 15 * 60_000 });
    checkRateLimit(`login:email:${body.email.toLowerCase()}`, { max: 8, windowMs: 15 * 60_000 });

    const { user, accessToken, rawRefreshToken } = await authService.login(body, meta);

    const response = apiSuccess({ user });
    response.cookies.set(accessTokenCookie(accessToken));
    response.cookies.set(refreshTokenCookie(rawRefreshToken));
    return response;
  } catch (err) {
    return apiErrorFromException(err);
  }
}
