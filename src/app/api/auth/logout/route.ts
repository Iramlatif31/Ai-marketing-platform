import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { REFRESH_TOKEN_COOKIE, expiredAccessTokenCookie, expiredRefreshTokenCookie } from "@/lib/http/cookies";
import { authService } from "@/modules/auth/services/auth.service";
import { getRequestMeta } from "@/lib/http/request-meta";
import { assertSameOriginRequest } from "@/lib/http/csrf";

export async function POST(req: NextRequest) {
  try {
    assertSameOriginRequest(req);

    const rawRefreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    await authService.logout(rawRefreshToken, getRequestMeta(req));

    const response = apiSuccess({});
    response.cookies.set(expiredAccessTokenCookie());
    response.cookies.set(expiredRefreshTokenCookie());
    return response;
  } catch (err) {
    return apiErrorFromException(err);
  }
}
