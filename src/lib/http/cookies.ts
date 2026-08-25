import { getEnv } from "@/lib/config/env";
import { accessTokenTtlSeconds, refreshTokenTtlSeconds } from "@/modules/auth/services/token.service";

export const ACCESS_TOKEN_COOKIE = "access_token";
export const REFRESH_TOKEN_COOKIE = "refresh_token";

function baseCookieOptions() {
  const env = getEnv();
  return {
    httpOnly: true as const,
    secure: env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    domain: env.COOKIE_DOMAIN || undefined,
  };
}

export function accessTokenCookie(value: string) {
  return {
    name: ACCESS_TOKEN_COOKIE,
    value,
    ...baseCookieOptions(),
    maxAge: accessTokenTtlSeconds(),
  };
}

export function refreshTokenCookie(value: string) {
  return {
    name: REFRESH_TOKEN_COOKIE,
    value,
    ...baseCookieOptions(),
    maxAge: refreshTokenTtlSeconds(),
  };
}

/**
 * Expired cookies used to clear auth state on logout. Setting maxAge: 0 with
 * the exact same path/domain as when the cookie was set is what makes the
 * browser actually delete it (a mismatched path/domain would just set an
 * unrelated, already-expired cookie and leave the original one behind).
 */
export function expiredAccessTokenCookie() {
  return { name: ACCESS_TOKEN_COOKIE, value: "", ...baseCookieOptions(), maxAge: 0 };
}

export function expiredRefreshTokenCookie() {
  return { name: REFRESH_TOKEN_COOKIE, value: "", ...baseCookieOptions(), maxAge: 0 };
}
