import { query, queryOne } from "@/lib/db/client";
import type { PasswordResetToken } from "@/modules/auth/types";

type TokenRow = {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  consumed_at: Date | null;
  created_at: Date;
};

function rowToToken(row: TokenRow): PasswordResetToken {
  return {
    id: row.id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    consumedAt: row.consumed_at,
    createdAt: row.created_at,
  };
}

export type CreatePasswordResetTokenInput = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

export interface PasswordResetTokenRepository {
  create(input: CreatePasswordResetTokenInput): Promise<PasswordResetToken>;
  findByTokenHash(hash: string): Promise<PasswordResetToken | null>;
  consume(id: string): Promise<void>;
}

export const passwordResetTokenRepository: PasswordResetTokenRepository = {
  async create(input) {
    const rows = await query<TokenRow>(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [input.userId, input.tokenHash, input.expiresAt],
    );
    const row = rows[0];
    if (!row) throw new Error("Failed to create password reset token");
    return rowToToken(row);
  },

  async findByTokenHash(hash) {
    const row = await queryOne<TokenRow>(
      "SELECT * FROM password_reset_tokens WHERE token_hash = $1",
      [hash],
    );
    return row ? rowToToken(row) : null;
  },

  async consume(id) {
    await query(
      "UPDATE password_reset_tokens SET consumed_at = now() WHERE id = $1 AND consumed_at IS NULL",
      [id],
    );
  },
};
