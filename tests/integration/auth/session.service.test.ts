import { describe, expect, it } from "vitest";
import { createSessionService } from "@/modules/auth/services/session.service";
import { verifyAccessToken } from "@/modules/auth/services/token.service";
import { createFakeSessionRepository } from "./fakes";

const meta = { ipAddress: "127.0.0.1", userAgent: "vitest" };

describe("sessionService", () => {
  it("creates a session tied to a user", async () => {
    const sessions = createSessionService(createFakeSessionRepository());
    const { session, rawRefreshToken } = await sessions.createForUser("user-1", meta);

    expect(session.userId).toBe("user-1");
    expect(rawRefreshToken).toHaveLength(64);
    expect(session.revokedAt).toBeNull();
  });

  it("rotates a valid refresh token into a new one and revokes the old session", async () => {
    const repository = createFakeSessionRepository();
    const sessions = createSessionService(repository);
    const { session, rawRefreshToken } = await sessions.createForUser("user-1", meta);

    const rotated = await sessions.rotate(rawRefreshToken);
    expect(rotated?.userId).toBe("user-1");
    expect(rotated?.rawRefreshToken).not.toBe(rawRefreshToken);

    const payload = await verifyAccessToken(rotated!.accessToken);
    expect(payload?.sub).toBe("user-1");

    const oldSession = await repository.findByRefreshTokenHash(session.refreshTokenHash);
    expect(oldSession?.revokedAt).not.toBeNull();
  });

  it("rejects reusing an already-rotated (revoked) refresh token", async () => {
    const sessions = createSessionService(createFakeSessionRepository());
    const { rawRefreshToken } = await sessions.createForUser("user-1", meta);

    await sessions.rotate(rawRefreshToken); // first use: valid, rotates
    const secondAttempt = await sessions.rotate(rawRefreshToken); // reuse of the old token
    expect(secondAttempt).toBeNull();
  });

  it("rejects an unknown refresh token", async () => {
    const sessions = createSessionService(createFakeSessionRepository());
    const result = await sessions.rotate("not-a-real-token");
    expect(result).toBeNull();
  });

  it("revoke() marks a session as revoked", async () => {
    const repository = createFakeSessionRepository();
    const sessions = createSessionService(repository);
    const { session } = await sessions.createForUser("user-1", meta);

    await sessions.revoke(session.id);

    const found = await repository.findByRefreshTokenHash(session.refreshTokenHash);
    expect(found?.revokedAt).not.toBeNull();
  });

  it("listActiveForUser() only returns non-revoked sessions for that user", async () => {
    const sessions = createSessionService(createFakeSessionRepository());
    const a = await sessions.createForUser("user-1", meta);
    const b = await sessions.createForUser("user-1", meta);
    await sessions.createForUser("user-2", meta); // a different user's session

    await sessions.revoke(a.session.id);

    const active = await sessions.listActiveForUser("user-1");
    expect(active.map((s) => s.id)).toEqual([b.session.id]);
  });

  it("revokeAllForUser() revokes every session except the one excluded", async () => {
    const sessions = createSessionService(createFakeSessionRepository());
    const a = await sessions.createForUser("user-1", meta);
    const b = await sessions.createForUser("user-1", meta);

    await sessions.revokeAllForUser("user-1", a.session.id);

    const active = await sessions.listActiveForUser("user-1");
    expect(active.map((s) => s.id)).toEqual([a.session.id]);
    expect(active.map((s) => s.id)).not.toContain(b.session.id);
  });

  it("revokeAllForUser() with no exception revokes everything", async () => {
    const sessions = createSessionService(createFakeSessionRepository());
    await sessions.createForUser("user-1", meta);
    await sessions.createForUser("user-1", meta);

    await sessions.revokeAllForUser("user-1");

    const active = await sessions.listActiveForUser("user-1");
    expect(active).toHaveLength(0);
  });

  it("findByRawRefreshToken() resolves the session that owns a raw token", async () => {
    const sessions = createSessionService(createFakeSessionRepository());
    const { session, rawRefreshToken } = await sessions.createForUser("user-1", meta);

    const found = await sessions.findByRawRefreshToken(rawRefreshToken);
    expect(found?.id).toBe(session.id);

    const notFound = await sessions.findByRawRefreshToken("not-a-real-token");
    expect(notFound).toBeNull();
  });
});
