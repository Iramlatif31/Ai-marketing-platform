export type UserStatus = "active" | "disabled";

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  emailVerifiedAt: Date | null;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicUser = Pick<User, "id" | "email" | "name" | "emailVerifiedAt" | "createdAt">;

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
  };
}

export type Session = {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  lastUsedAt: Date;
};

export type PublicSession = Pick<
  Session,
  "id" | "userAgent" | "ipAddress" | "expiresAt" | "createdAt" | "lastUsedAt"
> & { isCurrent: boolean };

export function toPublicSession(session: Session, currentSessionId: string | null): PublicSession {
  return {
    id: session.id,
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
    expiresAt: session.expiresAt,
    createdAt: session.createdAt,
    lastUsedAt: session.lastUsedAt,
    isCurrent: session.id === currentSessionId,
  };
}

export type RequestMeta = {
  ipAddress: string | null;
  userAgent: string | null;
};

export type VerificationToken = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
};

export type PasswordResetToken = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
};

export type AuthAuditEvent =
  | "register"
  | "login_success"
  | "login_failure"
  | "logout"
  | "email_verified"
  | "verification_email_resent"
  | "password_reset_requested"
  | "password_reset"
  | "password_changed"
  | "session_revoked";
