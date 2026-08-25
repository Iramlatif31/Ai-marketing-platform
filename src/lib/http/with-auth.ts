import type { NextRequest } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/http/cookies";
import { verifyAccessToken } from "@/modules/auth/services/token.service";
import { UnauthenticatedError } from "@/modules/auth/errors";

/**
 * Verifies the access token cookie and returns the authenticated userId.
 * Throws UnauthenticatedError (mapped to 401 by api-response) if missing/invalid.
 * Deliberately does not hit the database — callers that need the full user
 * record (e.g. /api/auth/me) fetch it themselves after this check.
 */
export async function requireAuth(req: NextRequest): Promise<{ userId: string }> {
  const token = req.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!token) {
    throw new UnauthenticatedError();
  }

  const payload = await verifyAccessToken(token);
  if (!payload) {
    throw new UnauthenticatedError();
  }

  return { userId: payload.sub };
}
