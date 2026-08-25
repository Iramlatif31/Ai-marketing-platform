import type { NextRequest } from "next/server";
import { REFRESH_TOKEN_COOKIE } from "@/lib/http/cookies";
import { sessionService } from "@/modules/auth/services/session.service";

/** Resolves the session id tied to this request's refresh-token cookie, if any. */
export async function getCurrentSessionId(req: NextRequest): Promise<string | null> {
  const rawRefreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  if (!rawRefreshToken) return null;

  const session = await sessionService.findByRawRefreshToken(rawRefreshToken);
  return session?.id ?? null;
}
