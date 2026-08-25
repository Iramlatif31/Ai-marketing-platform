import { query, queryOne } from "@/lib/db/client";
import type { Session } from "@/modules/auth/types";

type SessionRow = {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  user_agent: string | null;
  ip_address: string | null;
  expires_at: Date;
  revoked_at: Date | null;
  created_at: Date;
  last_used_at: Date;
};

function rowToSession(row: SessionRow): Session {
  return {
    id: row.id,
    userId: row.user_id,
    refreshTokenHash: row.refresh_token_hash,
    userAgent: row.user_agent,
    ipAddress: row.ip_address,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at,
  };
}

export type CreateSessionInput = {
  userId: string;
  refreshTokenHash: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: Date;
};

export interface SessionRepository {
  create(input: CreateSessionInput): Promise<Session>;
  findById(id: string): Promise<Session | null>;
  findByRefreshTokenHash(hash: string): Promise<Session | null>;
  findActiveByUserId(userId: string): Promise<Session[]>;
  revoke(id: string): Promise<void>;
  revokeAllForUser(userId: string, exceptSessionId?: string): Promise<void>;
}

export const sessionRepository: SessionRepository = {
  async create(input) {
    const rows = await query<SessionRow>(
      `INSERT INTO sessions (user_id, refresh_token_hash, user_agent, ip_address, expires_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [input.userId, input.refreshTokenHash, input.userAgent, input.ipAddress, input.expiresAt],
    );
    const row = rows[0];
    if (!row) throw new Error("Failed to create session");
    return rowToSession(row);
  },

  async findById(id) {
    const row = await queryOne<SessionRow>("SELECT * FROM sessions WHERE id = $1", [id]);
    return row ? rowToSession(row) : null;
  },

  async findByRefreshTokenHash(hash) {
    const row = await queryOne<SessionRow>(
      "SELECT * FROM sessions WHERE refresh_token_hash = $1",
      [hash],
    );
    return row ? rowToSession(row) : null;
  },

  async findActiveByUserId(userId) {
    const rows = await query<SessionRow>(
      `SELECT * FROM sessions
       WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > now()
       ORDER BY last_used_at DESC`,
      [userId],
    );
    return rows.map(rowToSession);
  },

  async revoke(id) {
    await query("UPDATE sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL", [id]);
  },

  async revokeAllForUser(userId, exceptSessionId) {
    await query(
      `UPDATE sessions
       SET revoked_at = now()
       WHERE user_id = $1 AND revoked_at IS NULL AND ($2::uuid IS NULL OR id != $2)`,
      [userId, exceptSessionId ?? null],
    );
  },
};
