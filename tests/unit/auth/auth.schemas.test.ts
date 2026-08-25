import { describe, expect, it } from "vitest";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordFormSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@/modules/auth/validators/auth.schemas";

describe("registerSchema", () => {
  const valid = {
    name: "Jane Doe",
    email: "jane@example.com",
    password: "Passw0rd",
    confirmPassword: "Passw0rd",
    acceptTerms: true as const,
  };

  it("accepts valid input", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "Different1" });
    expect(result.success).toBe(false);
  });

  it("rejects a password without a number", () => {
    const result = registerSchema.safeParse({ ...valid, password: "NoNumbers", confirmPassword: "NoNumbers" });
    expect(result.success).toBe(false);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({ ...valid, password: "P1a", confirmPassword: "P1a" });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({ ...valid, email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it("rejects when terms are not accepted", () => {
    const result = registerSchema.safeParse({ ...valid, acceptTerms: false });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts valid input", () => {
    expect(loginSchema.safeParse({ email: "jane@example.com", password: "anything" }).success).toBe(true);
  });

  it("rejects an empty password", () => {
    expect(loginSchema.safeParse({ email: "jane@example.com", password: "" }).success).toBe(false);
  });
});

describe("forgotPasswordSchema", () => {
  it("accepts a valid email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "jane@example.com" }).success).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });
});

describe("verifyEmailSchema", () => {
  it("rejects an empty token", () => {
    expect(verifyEmailSchema.safeParse({ token: "" }).success).toBe(false);
  });

  it("accepts a non-empty token", () => {
    expect(verifyEmailSchema.safeParse({ token: "abc123" }).success).toBe(true);
  });
});

describe("resetPasswordFormSchema", () => {
  it("accepts matching passwords", () => {
    expect(
      resetPasswordFormSchema.safeParse({ password: "Passw0rd", confirmPassword: "Passw0rd" }).success,
    ).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    expect(
      resetPasswordFormSchema.safeParse({ password: "Passw0rd", confirmPassword: "Different1" }).success,
    ).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("requires a token in addition to matching passwords", () => {
    const result = resetPasswordSchema.safeParse({
      token: "abc123",
      password: "Passw0rd",
      confirmPassword: "Passw0rd",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a missing token", () => {
    const result = resetPasswordSchema.safeParse({
      token: "",
      password: "Passw0rd",
      confirmPassword: "Passw0rd",
    });
    expect(result.success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  const valid = {
    currentPassword: "OldPassw0rd",
    newPassword: "NewPassw0rd",
    confirmNewPassword: "NewPassw0rd",
  };

  it("accepts valid input", () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects mismatched new passwords", () => {
    expect(
      changePasswordSchema.safeParse({ ...valid, confirmNewPassword: "Different1" }).success,
    ).toBe(false);
  });

  it("rejects a new password identical to the current one", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "SamePassw0rd",
        newPassword: "SamePassw0rd",
        confirmNewPassword: "SamePassw0rd",
      }).success,
    ).toBe(false);
  });
});
