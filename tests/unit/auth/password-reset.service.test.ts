import { beforeEach, describe, expect, it, vi } from "vitest";

const sendPasswordResetEmail = vi.fn().mockResolvedValue(undefined);
vi.mock("@/modules/auth/services/email.service", () => ({
  sendPasswordResetEmail: (...args: unknown[]) => sendPasswordResetEmail(...args),
}));

import { createPasswordResetService } from "@/modules/auth/services/password-reset.service";
import { createSessionService } from "@/modules/auth/services/session.service";
import { createAuditService } from "@/modules/auth/services/audit.service";
import { InvalidOrExpiredTokenError } from "@/modules/auth/errors";
import {
  createFakeAuditLogRepository,
  createFakePasswordResetTokenRepository,
  createFakeSessionRepository,
  createFakeUserRepository,
} from "../../integration/auth/fakes";

const meta = { ipAddress: "127.0.0.1", userAgent: "vitest" };

function setup() {
  const users = createFakeUserRepository();
  const tokens = createFakePasswordResetTokenRepository();
  const sessionRepository = createFakeSessionRepository();
  const sessions = createSessionService(sessionRepository);
  const auditLog = createFakeAuditLogRepository();
  const service = createPasswordResetService(users, tokens, sessions, createAuditService(auditLog));
  return { service, users, tokens, sessions };
}

beforeEach(() => {
  sendPasswordResetEmail.mockClear();
});

describe("passwordResetService.requestReset", () => {
  it("emails a reset link for a registered account", async () => {
    const { service, users } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "x", name: "Ana" });

    await service.requestReset(user.email, meta);

    expect(sendPasswordResetEmail).toHaveBeenCalledWith(user.email, user.name, expect.any(String));
  });

  it("silently no-ops for an unregistered email", async () => {
    const { service } = setup();
    await expect(service.requestReset("nobody@example.com", meta)).resolves.toBeUndefined();
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });
});

describe("passwordResetService.resetPassword", () => {
  it("sets a new password hash and revokes every existing session", async () => {
    const { service, users, sessions } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "old-hash", name: "Ana" });
    await sessions.createForUser(user.id, meta);
    await sessions.createForUser(user.id, meta);

    await service.requestReset(user.email, meta);
    const rawToken = sendPasswordResetEmail.mock.calls[0]?.[2] as string;

    await service.resetPassword(rawToken, "NewPassw0rd", meta);

    const updated = await users.findById(user.id);
    expect(updated?.passwordHash).not.toBe("old-hash");

    const active = await sessions.listActiveForUser(user.id);
    expect(active).toHaveLength(0);
  });

  it("rejects reusing an already-consumed token", async () => {
    const { service, users } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "old-hash", name: "Ana" });
    await service.requestReset(user.email, meta);
    const rawToken = sendPasswordResetEmail.mock.calls[0]?.[2] as string;

    await service.resetPassword(rawToken, "NewPassw0rd", meta);
    await expect(service.resetPassword(rawToken, "AnotherPassw0rd", meta)).rejects.toBeInstanceOf(
      InvalidOrExpiredTokenError,
    );
  });

  it("rejects an unknown token", async () => {
    const { service } = setup();
    await expect(service.resetPassword("not-a-real-token", "NewPassw0rd", meta)).rejects.toBeInstanceOf(
      InvalidOrExpiredTokenError,
    );
  });
});
