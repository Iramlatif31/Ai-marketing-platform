import { NextResponse } from "next/server";
import { AuthError } from "@/modules/auth/errors";

export type ApiSuccess<T> = { success: true; data: T };
export type ApiFailure = {
  success: false;
  error: {
    code: string;
    message: string;
    fieldErrors?: { field: string; message: string }[];
  };
};

export function apiSuccess<T>(data: T, init?: ResponseInit) {
  const body: ApiSuccess<T> = { success: true, data };
  return NextResponse.json(body, init);
}

export function apiError(
  code: string,
  message: string,
  status: number,
  fieldErrors?: { field: string; message: string }[],
) {
  const body: ApiFailure = { success: false, error: { code, message, fieldErrors } };
  return NextResponse.json(body, { status });
}

/**
 * Maps a caught error to a JSON response. AuthError subclasses carry their own
 * status/code; anything else is logged and returned as a generic 500 so
 * internals are never leaked to the client.
 */
export function apiErrorFromException(err: unknown) {
  if (err instanceof AuthError) {
    return apiError(err.code, err.message, err.status, err.fieldErrors);
  }

  console.error(err);
  return apiError("INTERNAL_ERROR", "Something went wrong. Please try again.", 500);
}
