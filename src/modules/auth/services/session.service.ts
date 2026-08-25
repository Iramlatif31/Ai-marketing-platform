import { sessionRepository, type SessionRepository } from "@/modules/auth/repositories/session.repository";
import { generateRefreshToken, hashRefreshToken, signAccessToken } from "@/modules/auth/services/token.service";
import type { RequestMeta, Session } from "@/modules/auth/types";

export type CreatedSession = { session: Session; rawRefreshToken: string };

export type RotatedSession = {
  userId: string;
  accessToken: string;
  rawRefreshToken: string;
};

export function createSessionService(repository: SessionRepository = sessionRepository) {
  async function createForUser(userId: string, meta: RequestMeta): Promise<CreatedSession> {
    const { raw, hash, expiresAt } = generateRefreshToken();
    const session = await repository.create({
      userId,
      refreshTokenHash: hash,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
      expiresAt,
    });
    return { session, rawRefreshToken: raw };
  }

  return {
    createForUser,

    async revoke(sessionId: string): Promise<void> {
      await repository.revoke(sessionId);
    },

    async revokeAllForUser(userId: string, exceptSessionId?: string): Promise<void> {
      await repository.revokeAllForUser(userId, exceptSessionId);
    },

    async listActiveForUser(userId: string): Promise<Session[]> {
      return repository.findActiveByUserId(userId);
    },

    async findById(sessionId: string): Promise<Session | null> {
      return repository.findById(sessionId);
    },

    /** Resolves the session that owns a given raw refresh token, if any. */
    async findByRawRefreshToken(rawRefreshToken: string): Promise<Session | null> {
      return repository.findByRefreshTokenHash(hashRefreshToken(rawRefreshToken));
    },

    /**
     * Validates a raw refresh token and, if it's an active, unexpired session,
     * rotates it: the old session row is revoked and a new one takes its place,
     * so a stolen-and-reused old token becomes detectable. Returns null for any
     * invalid/expired/revoked token — callers should treat that as "not logged in".
     */
    async rotate(rawRefreshToken: string): Promise<RotatedSession | null> {
      const hash = hashRefreshToken(rawRefreshToken);
      const session = await repository.findByRefreshTokenHash(hash);

      if (!session || session.revokedAt || session.expiresAt.getTime() < Date.now()) {
        return null;
      }

      await repository.revoke(session.id);

      const { rawRefreshToken: newRawRefreshToken } = await createForUser(session.userId, {
        userAgent: session.userAgent,
        ipAddress: session.ipAddress,
      });
      const accessToken = await signAccessToken(session.userId);

      return { userId: session.userId, accessToken, rawRefreshToken: newRawRefreshToken };
    },
  };
}

export const sessionService = createSessionService();
