import type { ZodError, ZodType } from "zod";
import { ValidationError } from "@/modules/auth/errors";

export function zodErrorToFieldErrors(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "form",
    message: issue.message,
  }));
}

/** Parses `input` against `schema`, throwing ValidationError (422) on failure. */
export function parseOrThrow<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(zodErrorToFieldErrors(result.error));
  }
  return result.data;
}
