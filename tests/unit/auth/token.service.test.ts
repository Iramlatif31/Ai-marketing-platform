import { describe, expect, it } from "vitest";
import {
  generateEmailVerificationToken,
  generatePasswordResetToken,
  generateRefreshToken,
  hashOpaqueToken,
  hashRefreshToken,
  parseDurationMs,
  signAccessToken,
  verifyAccessToken,
} from "@/modules/auth/services/token.service";

describe("token.service", () => {
  describe("parseDurationMs", () => {
    it.each([
      ["15m", 15 * 60_000],
      ["30d", 30 * 86_400_000],
      ["1h", 3_600_000],
      ["45s", 45_000],
    ])("parses %s", (input, expected) => {
      expect(parseDurationMs(input)).toBe(expected);
    });

    it("rejects an unrecognized format", () => {
      expect(() => parseDurationMs("15")).toThrow();
      expect(() => parseDurationMs("15x")).toThrow();
    });
  });

  describe("access tokens", () => {
    it("signs a token that verifies back to the same subject", async () => {
      const token = await signAccessToken("user-123");
      const payload = await verifyAccessToken(token);
      expect(payload?.sub).toBe("user-123");
    });

    it("rejects a garbage token", async () => {
      const payload = await verifyAccessToken("not-a-real-token");
      expect(payload).toBeNull();
    });
  });

  describe("refresh tokens", () => {
    it("generates a raw token whose hash matches hashRefreshToken", () => {
      const { raw, hash, expiresAt } = generateRefreshToken();
      expect(hashRefreshToken(raw)).toBe(hash);
      expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it("generates unique raw tokens", () => {
      const a = generateRefreshToken();
      const b = generateRefreshToken();
      expect(a.raw).not.toBe(b.raw);
    });
  });

  describe("email verification / password reset tokens", () => {
    it("generateEmailVerificationToken uses EMAIL_VERIFICATION_TTL and hashes consistently", () => {
      const { raw, hash, expiresAt } = generateEmailVerificationToken();
      expect(hashOpaqueToken(raw)).toBe(hash);
      expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
      // tests/setup.ts doesn't override EMAIL_VERIFICATION_TTL, default is 24h
      expect(expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 24 * 3_600_000 + 1000);
    });

    it("generatePasswordResetToken uses PASSWORD_RESET_TTL and hashes consistently", () => {
      const { raw, hash, expiresAt } = generatePasswordResetToken();
      expect(hashOpaqueToken(raw)).toBe(hash);
      expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
      // tests/setup.ts doesn't override PASSWORD_RESET_TTL, default is 1h
      expect(expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 3_600_000 + 1000);
    });
  });
});
