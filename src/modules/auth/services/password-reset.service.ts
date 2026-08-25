import { userRepository, type UserRepository } from "@/modules/auth/repositories/user.repository";
import {
  passwordResetTokenRepository,
  type PasswordResetTokenRepository,
} from "@/modules/auth/repositories/password-reset-token.repository";
import { generatePasswordResetToken, hashOpaqueToken } from "@/modules/auth/services/token.service";
import { hashPassword } from "@/modules/auth/services/password.service";
import { sendPasswordResetEmail } from "@/modules/auth/services/email.service";
import { createSessionService } from "@/modules/auth/services/session.service";
import { createAuditService, type AuditService } from "@/modules/auth/services/audit.service";
import { InvalidOrExpiredTokenError } from "@/modules/auth/errors";
import type { RequestMeta } from "@/modules/auth/types";

export function createPasswordResetService(
  users: UserRepository = userRepository,
  tokens: PasswordResetTokenRepository = passwordResetTokenRepository,
  sessions = createSessionService(),
  audit: Pick<AuditService, "record"> = createAuditService(),
) {
  return {
    /**
     * Always succeeds from the caller's perspective regardless of whether the
     * email exists — only a real account gets an email, which is what
     * prevents this endpoint from being used to enumerate registered users.
     */
    async requestReset(email: string, meta: RequestMeta): Promise<void> {
      const user = await users.findByEmail(email);
      if (!user) return;

      const { raw, hash, expiresAt } = generatePasswordResetToken();
      await tokens.create({ userId: user.id, tokenHash: hash, expiresAt });
      await sendPasswordResetEmail(user.email, user.name, raw);
      await audit.record("password_reset_requested", user.id, meta);
    },

    async resetPassword(rawToken: string, newPassword: string, meta: RequestMeta): Promise<{ userId: string }> {
      const hash = hashOpaqueToken(rawToken);
      const token = await tokens.findByTokenHash(hash);

      if (!token || token.consumedAt || token.expiresAt.getTime() < Date.now()) {
        throw new InvalidOrExpiredTokenError("This password reset link is invalid or has expired.");
      }

      const passwordHash = await hashPassword(newPassword);
      await users.updatePasswordHash(token.userId, passwordHash);
      await tokens.consume(token.id);

      // A password reset is often triggered because the account may be
      // compromised, so every existing session is force-revoked.
      await sessions.revokeAllForUser(token.userId);
      await audit.record("password_reset", token.userId, meta);

      return { userId: token.userId };
    },
  };
}

export const passwordResetService = createPasswordResetService();
