import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/modules/auth/services/password.service";

describe("password.service", () => {
  it("hashes a password and verifies the correct password against it", async () => {
    const hash = await hashPassword("Sup3rSecret!");
    expect(hash).not.toBe("Sup3rSecret!");

    await expect(verifyPassword("Sup3rSecret!", hash)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("Sup3rSecret!");
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("produces a different hash for the same password on each call (random salt)", async () => {
    const [a, b] = await Promise.all([hashPassword("Sup3rSecret!"), hashPassword("Sup3rSecret!")]);
    expect(a).not.toBe(b);
  });
});
