import { userRepository, type UserRepository } from "@/modules/auth/repositories/user.repository";
import { createSessionService } from "@/modules/auth/services/session.service";
import { createVerificationService, type VerificationService } from "@/modules/auth/services/verification.service";
import { createAuditService, type AuditService } from "@/modules/auth/services/audit.service";
import { hashPassword, verifyPassword } from "@/modules/auth/services/password.service";
import { signAccessToken } from "@/modules/auth/services/token.service";
import {
  AccountDisabledError,
  EmailAlreadyExistsError,
  IncorrectPasswordError,
  InvalidCredentialsError,
} from "@/modules/auth/errors";
import { toPublicUser, type PublicUser, type RequestMeta } from "@/modules/auth/types";
import type { LoginInput, RegisterInput } from "@/modules/auth/validators/auth.schemas";

export type LoginResult = {
  user: PublicUser;
  accessToken: string;
  rawRefreshToken: string;
};

export function createAuthService(
  repository: UserRepository = userRepository,
  sessions = createSessionService(),
  verification: Pick<VerificationService, "sendVerificationFor"> = createVerificationService(),
  audit: Pick<AuditService, "record"> = createAuditService(),
) {
  return {
    async register(
      input: Omit<RegisterInput, "confirmPassword" | "acceptTerms">,
      meta: RequestMeta,
    ): Promise<PublicUser> {
      const existing = await repository.findByEmail(input.email);
      if (existing) {
        throw new EmailAlreadyExistsError();
      }

      const passwordHash = await hashPassword(input.password);
      const user = await repository.create({
        email: input.email,
        passwordHash,
        name: input.name,
      });

      try {
        await verification.sendVerificationFor(user);
      } catch (err) {
        // The account is already created at this point — a broken email
        // provider shouldn't block registration. The user can request the
        // link again later from the "check your inbox" page.
        console.error("Failed to send verification email during registration", err);
      }
      await audit.record("register", user.id, meta);

      return toPublicUser(user);
    },

    async login(input: LoginInput, meta: RequestMeta): Promise<LoginResult> {
      const user = await repository.findByEmail(input.email);
      if (!user) {
        await audit.record("login_failure", null, meta);
        throw new InvalidCredentialsError();
      }

      const passwordMatches = await verifyPassword(input.password, user.passwordHash);
      if (!passwordMatches) {
        await audit.record("login_failure", user.id, meta);
        throw new InvalidCredentialsError();
      }

      if (user.status !== "active") {
        throw new AccountDisabledError();
      }

      const accessToken = await signAccessToken(user.id);
      const { rawRefreshToken } = await sessions.createForUser(user.id, meta);

      await audit.record("login_success", user.id, meta);

      return { user: toPublicUser(user), accessToken, rawRefreshToken };
    },

    async logout(rawRefreshToken: string | undefined, meta: RequestMeta): Promise<void> {
      if (!rawRefreshToken) return;

      const session = await sessions.findByRawRefreshToken(rawRefreshToken);
      if (!session) return;

      await sessions.revoke(session.id);
      await audit.record("logout", session.userId, meta);
    },

    async changePassword(
      userId: string,
      input: { currentPassword: string; newPassword: string },
      meta: RequestMeta,
      currentSessionId: string | null,
    ): Promise<void> {
      const user = await repository.findById(userId);
      if (!user) {
        throw new InvalidCredentialsError();
      }

      const matches = await verifyPassword(input.currentPassword, user.passwordHash);
      if (!matches) {
        throw new IncorrectPasswordError();
      }

      const passwordHash = await hashPassword(input.newPassword);
      await repository.updatePasswordHash(userId, passwordHash);
      // Keep the session that made this request alive; force re-login everywhere else.
      await sessions.revokeAllForUser(userId, currentSessionId ?? undefined);
      await audit.record("password_changed", userId, meta);
    },
  };
}

export const authService = createAuthService();
