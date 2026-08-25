import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { randomBytes, createHash } from "node:crypto";
import { getEnv } from "@/lib/config/env";

const DURATION_UNIT_MS: Record<string, number> = {
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
  w: 604_800_000,
};

/** Parses simple durations like "15m", "30d" into milliseconds. */
export function parseDurationMs(duration: string): number {
  const match = /^(\d+)(s|m|h|d|w)$/.exec(duration.trim());
  if (!match) {
    throw new Error(`Invalid duration format: "${duration}" (expected e.g. "15m", "30d")`);
  }
  const [, amount, unit] = match;
  return Number(amount) * DURATION_UNIT_MS[unit as keyof typeof DURATION_UNIT_MS];
}

function getSecretKey() {
  return new TextEncoder().encode(getEnv().JWT_ACCESS_SECRET);
}

export type AccessTokenPayload = { sub: string };

export async function signAccessToken(userId: string): Promise<string> {
  const env = getEnv();
  return new SignJWT({} satisfies JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(env.JWT_ACCESS_TTL)
    .sign(getSecretKey());
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub) return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}

export function accessTokenTtlSeconds(): number {
  return Math.floor(parseDurationMs(getEnv().JWT_ACCESS_TTL) / 1000);
}

export function refreshTokenTtlSeconds(): number {
  return Math.floor(parseDurationMs(getEnv().JWT_REFRESH_TTL) / 1000);
}

export type OpaqueToken = { raw: string; hash: string; expiresAt: Date };

/**
 * Generates a cryptographically random opaque token and its SHA-256 hash.
 * Only the hash is ever persisted (refresh tokens, email verification links,
 * password reset links all use this) — a DB leak never hands out a usable token.
 */
export function generateOpaqueToken(ttlDuration: string): OpaqueToken {
  const raw = randomBytes(32).toString("hex");
  return {
    raw,
    hash: hashOpaqueToken(raw),
    expiresAt: new Date(Date.now() + parseDurationMs(ttlDuration)),
  };
}

export function hashOpaqueToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function generateRefreshToken(): OpaqueToken {
  return generateOpaqueToken(getEnv().JWT_REFRESH_TTL);
}

export function hashRefreshToken(raw: string): string {
  return hashOpaqueToken(raw);
}

export function generateEmailVerificationToken(): OpaqueToken {
  return generateOpaqueToken(getEnv().EMAIL_VERIFICATION_TTL);
}

export function generatePasswordResetToken(): OpaqueToken {
  return generateOpaqueToken(getEnv().PASSWORD_RESET_TTL);
}
