import { randomUUID } from "node:crypto";
import type { CreateUserInput, UserRepository } from "@/modules/auth/repositories/user.repository";
import type { CreateSessionInput, SessionRepository } from "@/modules/auth/repositories/session.repository";
import type {
  CreateVerificationTokenInput,
  VerificationTokenRepository,
} from "@/modules/auth/repositories/verification-token.repository";
import type {
  CreatePasswordResetTokenInput,
  PasswordResetTokenRepository,
} from "@/modules/auth/repositories/password-reset-token.repository";
import type {
  AuditLogRepository,
  RecordAuditEventInput,
} from "@/modules/auth/repositories/audit-log.repository";
import type { PasswordResetToken, Session, User, VerificationToken } from "@/modules/auth/types";

/**
 * In-memory stand-ins for the Postgres-backed repositories, used so the auth
 * business logic can be exercised end to end without a real database
 * connection. Every real repository implements the same interface, so these
 * tests double as a contract check.
 */
export function createFakeUserRepository(): UserRepository {
  const users: User[] = [];

  return {
    async findByEmail(email) {
      return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
    },
    async findById(id) {
      return users.find((u) => u.id === id) ?? null;
    },
    async create(input: CreateUserInput) {
      const now = new Date();
      const user: User = {
        id: randomUUID(),
        email: input.email,
        passwordHash: input.passwordHash,
        name: input.name,
        emailVerifiedAt: null,
        status: "active",
        createdAt: now,
        updatedAt: now,
      };
      users.push(user);
      return user;
    },
    async updatePasswordHash(userId, passwordHash) {
      const user = users.find((u) => u.id === userId);
      if (user) user.passwordHash = passwordHash;
    },
    async markEmailVerified(userId) {
      const user = users.find((u) => u.id === userId);
      if (user && !user.emailVerifiedAt) user.emailVerifiedAt = new Date();
    },
  };
}

export function createFakeSessionRepository(): SessionRepository {
  const sessions: Session[] = [];

  return {
    async create(input: CreateSessionInput) {
      const now = new Date();
      const session: Session = {
        id: randomUUID(),
        userId: input.userId,
        refreshTokenHash: input.refreshTokenHash,
        userAgent: input.userAgent,
        ipAddress: input.ipAddress,
        expiresAt: input.expiresAt,
        revokedAt: null,
        createdAt: now,
        lastUsedAt: now,
      };
      sessions.push(session);
      return session;
    },
    async findById(id) {
      return sessions.find((s) => s.id === id) ?? null;
    },
    async findByRefreshTokenHash(hash) {
      return sessions.find((s) => s.refreshTokenHash === hash) ?? null;
    },
    async findActiveByUserId(userId) {
      const now = Date.now();
      return sessions.filter((s) => s.userId === userId && !s.revokedAt && s.expiresAt.getTime() > now);
    },
    async revoke(id) {
      const session = sessions.find((s) => s.id === id);
      if (session) session.revokedAt = new Date();
    },
    async revokeAllForUser(userId, exceptSessionId) {
      const now = new Date();
      for (const session of sessions) {
        if (session.userId === userId && !session.revokedAt && session.id !== exceptSessionId) {
          session.revokedAt = now;
        }
      }
    },
  };
}

export function createFakeVerificationTokenRepository(): VerificationTokenRepository {
  const tokens: VerificationToken[] = [];

  return {
    async create(input: CreateVerificationTokenInput) {
      const token: VerificationToken = {
        id: randomUUID(),
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
        consumedAt: null,
        createdAt: new Date(),
      };
      tokens.push(token);
      return token;
    },
    async findByTokenHash(hash) {
      return tokens.find((t) => t.tokenHash === hash) ?? null;
    },
    async consume(id) {
      const token = tokens.find((t) => t.id === id);
      if (token) token.consumedAt = new Date();
    },
  };
}

export function createFakePasswordResetTokenRepository(): PasswordResetTokenRepository {
  const tokens: PasswordResetToken[] = [];

  return {
    async create(input: CreatePasswordResetTokenInput) {
      const token: PasswordResetToken = {
        id: randomUUID(),
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
        consumedAt: null,
        createdAt: new Date(),
      };
      tokens.push(token);
      return token;
    },
    async findByTokenHash(hash) {
      return tokens.find((t) => t.tokenHash === hash) ?? null;
    },
    async consume(id) {
      const token = tokens.find((t) => t.id === id);
      if (token) token.consumedAt = new Date();
    },
  };
}

export function createFakeAuditLogRepository(): AuditLogRepository & { events: RecordAuditEventInput[] } {
  const events: RecordAuditEventInput[] = [];
  return {
    events,
    async record(input) {
      events.push(input);
    },
  };
}

/** No-op verification stub: satisfies what auth.service needs without sending real email. */
export function createNoopVerification(): { sendVerificationFor: () => Promise<void> } {
  return { sendVerificationFor: async () => {} };
}
