import { userRepository, type UserRepository } from "@/modules/auth/repositories/user.repository";
import {
  verificationTokenRepository,
  type VerificationTokenRepository,
} from "@/modules/auth/repositories/verification-token.repository";
import { generateEmailVerificationToken, hashOpaqueToken } from "@/modules/auth/services/token.service";
import { sendVerificationEmail } from "@/modules/auth/services/email.service";
import { createAuditService, type AuditService } from "@/modules/auth/services/audit.service";
import { InvalidOrExpiredTokenError } from "@/modules/auth/errors";
import type { RequestMeta, User } from "@/modules/auth/types";

export function createVerificationService(
  users: UserRepository = userRepository,
  tokens: VerificationTokenRepository = verificationTokenRepository,
  audit: Pick<AuditService, "record"> = createAuditService(),
) {
  async function sendVerificationFor(user: User): Promise<void> {
    const { raw, hash, expiresAt } = generateEmailVerificationToken();
    await tokens.create({ userId: user.id, tokenHash: hash, expiresAt });
    await sendVerificationEmail(user.email, user.name, raw);
  }

  return {
    sendVerificationFor,

    /**
     * Looks up the account and (re)sends a verification email if it exists
     * and isn't already verified. Silently no-ops otherwise — the caller
     * always reports a generic "check your inbox" success either way, so
     * this never reveals whether an email is registered.
     */
    async requestResend(email: string, meta: RequestMeta): Promise<void> {
      const user = await users.findByEmail(email);
      if (!user || user.emailVerifiedAt) return;

      await sendVerificationFor(user);
      await audit.record("verification_email_resent", user.id, meta);
    },

    async verify(rawToken: string, meta: RequestMeta): Promise<void> {
      const hash = hashOpaqueToken(rawToken);
      const token = await tokens.findByTokenHash(hash);

      if (!token || token.consumedAt || token.expiresAt.getTime() < Date.now()) {
        throw new InvalidOrExpiredTokenError("This verification link is invalid or has expired.");
      }

      await tokens.consume(token.id);
      await users.markEmailVerified(token.userId);
      await audit.record("email_verified", token.userId, meta);
    },
  };
}

export const verificationService = createVerificationService();

export type VerificationService = ReturnType<typeof createVerificationService>;
