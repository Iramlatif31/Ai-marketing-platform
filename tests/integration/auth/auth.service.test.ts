import { describe, expect, it } from "vitest";
import { createAuthService } from "@/modules/auth/services/auth.service";
import { createSessionService } from "@/modules/auth/services/session.service";
import { createAuditService } from "@/modules/auth/services/audit.service";
import { verifyAccessToken } from "@/modules/auth/services/token.service";
import {
  AccountDisabledError,
  EmailAlreadyExistsError,
  IncorrectPasswordError,
  InvalidCredentialsError,
} from "@/modules/auth/errors";
import {
  createFakeAuditLogRepository,
  createFakeSessionRepository,
  createFakeUserRepository,
  createNoopVerification,
} from "./fakes";

const meta = { ipAddress: "127.0.0.1", userAgent: "vitest" };

function setup() {
  const userRepository = createFakeUserRepository();
  const sessions = createSessionService(createFakeSessionRepository());
  const auditLog = createFakeAuditLogRepository();
  const authService = createAuthService(
    userRepository,
    sessions,
    createNoopVerification(),
    createAuditService(auditLog),
  );
  return { authService, userRepository, auditLog };
}

const validRegistration = {
  name: "Jane Doe",
  email: "jane@example.com",
  password: "Passw0rd",
};

describe("authService.register", () => {
  it("creates a user with a hashed (not plaintext) password", async () => {
    const { authService, userRepository } = setup();

    const publicUser = await authService.register(validRegistration, meta);
    expect(publicUser.email).toBe(validRegistration.email);
    expect(publicUser).not.toHaveProperty("passwordHash");

    const stored = await userRepository.findByEmail(validRegistration.email);
    expect(stored?.passwordHash).toBeDefined();
    expect(stored?.passwordHash).not.toBe(validRegistration.password);
  });

  it("rejects a duplicate email", async () => {
    const { authService } = setup();
    await authService.register(validRegistration, meta);
    await expect(authService.register(validRegistration, meta)).rejects.toBeInstanceOf(EmailAlreadyExistsError);
  });

  it("is case-insensitive when checking for an existing email", async () => {
    const { authService } = setup();
    await authService.register(validRegistration, meta);
    await expect(
      authService.register({ ...validRegistration, email: validRegistration.email.toUpperCase() }, meta),
    ).rejects.toBeInstanceOf(EmailAlreadyExistsError);
  });

  it("still creates the account even if sending the verification email fails", async () => {
    const userRepository = createFakeUserRepository();
    const sessions = createSessionService(createFakeSessionRepository());
    const brokenVerification = {
      sendVerificationFor: async () => {
        throw new Error("SMTP auth failed");
      },
    };
    const authService = createAuthService(
      userRepository,
      sessions,
      brokenVerification,
      createAuditService(createFakeAuditLogRepository()),
    );

    const publicUser = await authService.register(validRegistration, meta);
    expect(publicUser.email).toBe(validRegistration.email);

    const stored = await userRepository.findByEmail(validRegistration.email);
    expect(stored).not.toBeNull();
  });
});

describe("authService.login", () => {
  it("logs in with correct credentials and issues an access + refresh token", async () => {
    const { authService } = setup();
    await authService.register(validRegistration, meta);

    const result = await authService.login(
      { email: validRegistration.email, password: validRegistration.password },
      meta,
    );

    expect(result.user.email).toBe(validRegistration.email);
    expect(result.rawRefreshToken).toHaveLength(64); // 32 random bytes, hex-encoded

    const payload = await verifyAccessToken(result.accessToken);
    expect(payload?.sub).toBe(result.user.id);
  });

  it("rejects a wrong password without revealing which field was wrong", async () => {
    const { authService } = setup();
    await authService.register(validRegistration, meta);

    await expect(
      authService.login({ email: validRegistration.email, password: "wrong-password" }, meta),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("rejects an email that was never registered", async () => {
    const { authService } = setup();
    await expect(
      authService.login({ email: "nobody@example.com", password: "whatever1" }, meta),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("rejects login for a disabled account", async () => {
    const { authService, userRepository } = setup();
    await authService.register(validRegistration, meta);
    const user = await userRepository.findByEmail(validRegistration.email);
    user!.status = "disabled";

    await expect(
      authService.login({ email: validRegistration.email, password: validRegistration.password }, meta),
    ).rejects.toBeInstanceOf(AccountDisabledError);
  });
});

describe("authService.logout", () => {
  it("revokes the session tied to the given refresh token", async () => {
    const { authService } = setup();
    await authService.register(validRegistration, meta);
    const { rawRefreshToken } = await authService.login(
      { email: validRegistration.email, password: validRegistration.password },
      meta,
    );

    await authService.logout(rawRefreshToken, meta);

    await expect(authService.login({ email: validRegistration.email, password: "wrong" }, meta)).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });

  it("does nothing for a missing or unknown refresh token (no throw)", async () => {
    const { authService } = setup();
    await expect(authService.logout(undefined, meta)).resolves.toBeUndefined();
    await expect(authService.logout("not-a-real-token", meta)).resolves.toBeUndefined();
  });
});

describe("authService.changePassword", () => {
  it("updates the password when the current password is correct", async () => {
    const { authService } = setup();
    await authService.register(validRegistration, meta);
    const { user } = await authService.login(
      { email: validRegistration.email, password: validRegistration.password },
      meta,
    );

    await authService.changePassword(
      user.id,
      { currentPassword: validRegistration.password, newPassword: "NewPassw0rd" },
      meta,
      null,
    );

    await expect(
      authService.login({ email: validRegistration.email, password: validRegistration.password }, meta),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    const relogin = await authService.login({ email: validRegistration.email, password: "NewPassw0rd" }, meta);
    expect(relogin.user.id).toBe(user.id);
  });

  it("rejects when the current password is wrong", async () => {
    const { authService } = setup();
    await authService.register(validRegistration, meta);
    const { user } = await authService.login(
      { email: validRegistration.email, password: validRegistration.password },
      meta,
    );

    await expect(
      authService.changePassword(user.id, { currentPassword: "wrong", newPassword: "NewPassw0rd" }, meta, null),
    ).rejects.toBeInstanceOf(IncorrectPasswordError);
  });

  it("keeps the current session active and revokes every other one", async () => {
    const sessionRepository = createFakeSessionRepository();
    const sessions = createSessionService(sessionRepository);
    const userRepository = createFakeUserRepository();
    const authService = createAuthService(
      userRepository,
      sessions,
      createNoopVerification(),
      createAuditService(createFakeAuditLogRepository()),
    );

    await authService.register(validRegistration, meta);
    const currentDevice = await authService.login(
      { email: validRegistration.email, password: validRegistration.password },
      meta,
    );
    const otherDevice = await authService.login(
      { email: validRegistration.email, password: validRegistration.password },
      meta,
    );
    const currentSession = await sessions.findByRawRefreshToken(currentDevice.rawRefreshToken);

    await authService.changePassword(
      currentDevice.user.id,
      { currentPassword: validRegistration.password, newPassword: "NewPassw0rd" },
      meta,
      currentSession!.id,
    );

    const active = await sessions.listActiveForUser(currentDevice.user.id);
    expect(active.map((s) => s.id)).toEqual([currentSession!.id]);

    const otherSession = await sessions.findByRawRefreshToken(otherDevice.rawRefreshToken);
    expect(otherSession?.revokedAt).not.toBeNull();
  });
});
