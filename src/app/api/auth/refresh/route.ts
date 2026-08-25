import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { REFRESH_TOKEN_COOKIE, accessTokenCookie, refreshTokenCookie } from "@/lib/http/cookies";
import { sessionService } from "@/modules/auth/services/session.service";
import { InvalidRefreshTokenError } from "@/modules/auth/errors";
import { assertSameOriginRequest } from "@/lib/http/csrf";

export async function POST(req: NextRequest) {
  try {
    assertSameOriginRequest(req);

    const rawRefreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    if (!rawRefreshToken) {
      throw new InvalidRefreshTokenError();
    }

    const rotated = await sessionService.rotate(rawRefreshToken);
    if (!rotated) {
      throw new InvalidRefreshTokenError();
    }

    const response = apiSuccess({});
    response.cookies.set(accessTokenCookie(rotated.accessToken));
    response.cookies.set(refreshTokenCookie(rotated.rawRefreshToken));
    return response;
  } catch (err) {
    return apiErrorFromException(err);
  }
}
