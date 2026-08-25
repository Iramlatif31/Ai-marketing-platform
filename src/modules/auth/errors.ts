export type FieldError = { field: string; message: string };

export class AuthError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fieldErrors?: FieldError[];

  constructor(code: string, message: string, status: number, fieldErrors?: FieldError[]) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export class ValidationError extends AuthError {
  constructor(fieldErrors: FieldError[]) {
    super("VALIDATION_ERROR", "One or more fields are invalid.", 422, fieldErrors);
  }
}

export class EmailAlreadyExistsError extends AuthError {
  constructor() {
    // Deliberately vague at the HTTP boundary in some flows (e.g. forgot-password),
    // but registration returns this explicitly since the email field is what's invalid.
    super("AUTH_EMAIL_TAKEN", "An account with this email already exists.", 409);
  }
}

export class InvalidCredentialsError extends AuthError {
  constructor() {
    super("AUTH_INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }
}

export class AccountDisabledError extends AuthError {
  constructor() {
    super("AUTH_ACCOUNT_DISABLED", "This account has been disabled.", 403);
  }
}

export class UnauthenticatedError extends AuthError {
  constructor() {
    super("AUTH_UNAUTHENTICATED", "You must be signed in to do that.", 401);
  }
}

export class InvalidRefreshTokenError extends AuthError {
  constructor() {
    super("AUTH_INVALID_REFRESH_TOKEN", "Your session has expired. Please log in again.", 401);
  }
}

export class InvalidOrExpiredTokenError extends AuthError {
  constructor(message = "This link is invalid or has expired.") {
    super("AUTH_TOKEN_INVALID_OR_EXPIRED", message, 400);
  }
}

export class IncorrectPasswordError extends AuthError {
  constructor() {
    super("AUTH_INCORRECT_PASSWORD", "Your current password is incorrect.", 401, [
      { field: "currentPassword", message: "Your current password is incorrect." },
    ]);
  }
}

export class RateLimitedError extends AuthError {
  constructor(retryAfterSeconds: number) {
    super(
      "AUTH_RATE_LIMITED",
      `Too many attempts. Please try again in ${Math.ceil(retryAfterSeconds / 60) || 1} minute(s).`,
      429,
    );
  }
}

export class SameOriginRequiredError extends AuthError {
  constructor() {
    super("AUTH_CROSS_ORIGIN_REQUEST", "This request could not be verified.", 403);
  }
}

export class SessionNotFoundError extends AuthError {
  constructor() {
    super("AUTH_SESSION_NOT_FOUND", "That session could not be found.", 404);
  }
}
