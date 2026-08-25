import type { PublicSession, PublicUser } from "@/modules/auth/types";

// Server-side PublicUser/PublicSession type their date fields as `Date`,
// which is accurate on the server but not once a value has crossed a JSON
// response — JSON.stringify turns every Date into an ISO string, and the
// client only ever gets that string back. These client-side DTOs describe
// what actually arrives here, so components don't need to cast dates.
export type ClientUser = Omit<PublicUser, "emailVerifiedAt" | "createdAt"> & {
  emailVerifiedAt: string | null;
  createdAt: string;
};

export type ClientSession = Omit<PublicSession, "expiresAt" | "createdAt" | "lastUsedAt"> & {
  expiresAt: string;
  createdAt: string;
  lastUsedAt: string;
};

export type ApiFieldError = { field: string; message: string };

export class ApiRequestError extends Error {
  readonly code: string;
  readonly fieldErrors?: ApiFieldError[];

  constructor(code: string, message: string, fieldErrors?: ApiFieldError[]) {
    super(message);
    this.name = "ApiRequestError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

type ApiEnvelope<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string; fieldErrors?: ApiFieldError[] } };

// Sent on every request so the server can tell a same-origin fetch() call
// apart from a cross-site form/navigation — see lib/http/csrf.ts.
const SAME_ORIGIN_HEADERS = { "X-Requested-With": "XMLHttpRequest" };

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(path, { credentials: "include", ...init });
  const json = (await res.json()) as ApiEnvelope<T>;
  if (!json.success) {
    throw new ApiRequestError(json.error.code, json.error.message, json.error.fieldErrors);
  }
  return json.data;
}

function post<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...SAME_ORIGIN_HEADERS },
    body: JSON.stringify(body),
  });
}

function get<T>(path: string): Promise<T> {
  return request<T>(path, { method: "GET" });
}

function del<T>(path: string): Promise<T> {
  return request<T>(path, { method: "DELETE", headers: SAME_ORIGIN_HEADERS });
}

export function registerRequest(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}) {
  return post<{ user: ClientUser }>("/api/auth/register", input);
}

export function loginRequest(input: { email: string; password: string }) {
  return post<{ user: ClientUser }>("/api/auth/login", input);
}

export function fetchCurrentUser() {
  return get<{ user: ClientUser }>("/api/auth/me");
}

export function refreshSession() {
  return post<Record<string, never>>("/api/auth/refresh", {});
}

export function logoutRequest() {
  return post<Record<string, never>>("/api/auth/logout", {});
}

export function verifyEmailRequest(token: string) {
  return post<Record<string, never>>("/api/auth/verify-email", { token });
}

export function resendVerificationRequest(email: string) {
  return post<Record<string, never>>("/api/auth/verify-email/resend", { email });
}

export function forgotPasswordRequest(email: string) {
  return post<Record<string, never>>("/api/auth/forgot-password", { email });
}

export function resetPasswordRequest(input: { token: string; password: string; confirmPassword: string }) {
  return post<Record<string, never>>("/api/auth/reset-password", input);
}

export function changePasswordRequest(input: {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}) {
  return post<Record<string, never>>("/api/auth/change-password", input);
}

export function listSessionsRequest() {
  return get<{ sessions: ClientSession[] }>("/api/auth/sessions");
}

export function revokeSessionRequest(id: string) {
  return del<Record<string, never>>(`/api/auth/sessions/${encodeURIComponent(id)}`);
}
