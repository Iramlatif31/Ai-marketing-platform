import { beforeEach, describe, expect, it, vi } from "vitest";

const sendVerificationEmail = vi.fn().mockResolvedValue(undefined);
vi.mock("@/modules/auth/services/email.service", () => ({
  sendVerificationEmail: (...args: unknown[]) => sendVerificationEmail(...args),
}));

import { createVerificationService } from "@/modules/auth/services/verification.service";
import { createAuditService } from "@/modules/auth/services/audit.service";
import { InvalidOrExpiredTokenError } from "@/modules/auth/errors";
import {
  createFakeAuditLogRepository,
  createFakeUserRepository,
  createFakeVerificationTokenRepository,
} from "../../integration/auth/fakes";

const meta = { ipAddress: "127.0.0.1", userAgent: "vitest" };

function setup() {
  const users = createFakeUserRepository();
  const tokens = createFakeVerificationTokenRepository();
  const auditLog = createFakeAuditLogRepository();
  const service = createVerificationService(users, tokens, createAuditService(auditLog));
  return { service, users, tokens, auditLog };
}

beforeEach(() => {
  sendVerificationEmail.mockClear();
});

describe("verificationService.sendVerificationFor", () => {
  it("creates a token and emails the raw (unhashed) value", async () => {
    const { service, users } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "x", name: "Ana" });

    await service.sendVerificationFor(user);

    expect(sendVerificationEmail).toHaveBeenCalledWith(user.email, user.name, expect.any(String));
  });
});

describe("verificationService.verify", () => {
  it("marks the user verified and consumes the token", async () => {
    const { service, users } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "x", name: "Ana" });
    await service.sendVerificationFor(user);
    const rawToken = sendVerificationEmail.mock.calls[0]?.[2] as string;

    await service.verify(rawToken, meta);

    const updated = await users.findById(user.id);
    expect(updated?.emailVerifiedAt).not.toBeNull();
  });

  it("rejects reusing an already-consumed token", async () => {
    const { service, users } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "x", name: "Ana" });
    await service.sendVerificationFor(user);
    const rawToken = sendVerificationEmail.mock.calls[0]?.[2] as string;

    await service.verify(rawToken, meta);
    await expect(service.verify(rawToken, meta)).rejects.toBeInstanceOf(InvalidOrExpiredTokenError);
  });

  it("rejects an unknown token", async () => {
    const { service } = setup();
    await expect(service.verify("not-a-real-token", meta)).rejects.toBeInstanceOf(InvalidOrExpiredTokenError);
  });
});

describe("verificationService.requestResend", () => {
  it("sends a new email for an unverified, existing account", async () => {
    const { service, users } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "x", name: "Ana" });

    await service.requestResend(user.email, meta);

    expect(sendVerificationEmail).toHaveBeenCalledTimes(1);
  });

  it("silently no-ops for an unknown email (never reveals whether it's registered)", async () => {
    const { service } = setup();
    await expect(service.requestResend("nobody@example.com", meta)).resolves.toBeUndefined();
    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });

  it("silently no-ops for an already-verified account", async () => {
    const { service, users } = setup();
    const user = await users.create({ email: "a@example.com", passwordHash: "x", name: "Ana" });
    await users.markEmailVerified(user.id);

    await service.requestResend(user.email, meta);
    expect(sendVerificationEmail).not.toHaveBeenCalled();
  });
});
