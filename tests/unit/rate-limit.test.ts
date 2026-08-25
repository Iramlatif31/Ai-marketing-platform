import { describe, expect, it } from "vitest";
import { checkRateLimit } from "@/lib/rate-limit";
import { RateLimitedError } from "@/modules/auth/errors";

describe("checkRateLimit", () => {
  it("allows requests up to the max within the window", () => {
    const key = `test:${Math.random()}`;
    for (let i = 0; i < 5; i++) {
      expect(() => checkRateLimit(key, { max: 5, windowMs: 60_000 })).not.toThrow();
    }
  });

  it("throws RateLimitedError once the max is exceeded", () => {
    const key = `test:${Math.random()}`;
    for (let i = 0; i < 3; i++) {
      checkRateLimit(key, { max: 3, windowMs: 60_000 });
    }
    expect(() => checkRateLimit(key, { max: 3, windowMs: 60_000 })).toThrow(RateLimitedError);
  });

  it("tracks independent keys independently", () => {
    const keyA = `test:a:${Math.random()}`;
    const keyB = `test:b:${Math.random()}`;
    checkRateLimit(keyA, { max: 1, windowMs: 60_000 });
    expect(() => checkRateLimit(keyB, { max: 1, windowMs: 60_000 })).not.toThrow();
    expect(() => checkRateLimit(keyA, { max: 1, windowMs: 60_000 })).toThrow(RateLimitedError);
  });
});
