import { query, queryOne } from "@/lib/db/client";
import type { VerificationToken } from "@/modules/auth/types";

type TokenRow = {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  consumed_at: Date | null;
  created_at: Date;
};

function rowToToken(row: TokenRow): VerificationToken {
  return {
    id: row.id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    consumedAt: row.consumed_at,
    createdAt: row.created_at,
  };
}

export type CreateVerificationTokenInput = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

export interface VerificationTokenRepository {
  create(input: CreateVerificationTokenInput): Promise<VerificationToken>;
  findByTokenHash(hash: string): Promise<VerificationToken | null>;
  consume(id: string): Promise<void>;
}

export const verificationTokenRepository: VerificationTokenRepository = {
  async create(input) {
    const rows = await query<TokenRow>(
      `INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [input.userId, input.tokenHash, input.expiresAt],
    );
    const row = rows[0];
    if (!row) throw new Error("Failed to create verification token");
    return rowToToken(row);
  },

  async findByTokenHash(hash) {
    const row = await queryOne<TokenRow>(
      "SELECT * FROM email_verification_tokens WHERE token_hash = $1",
      [hash],
    );
    return row ? rowToToken(row) : null;
  },

  async consume(id) {
    await query(
      "UPDATE email_verification_tokens SET consumed_at = now() WHERE id = $1 AND consumed_at IS NULL",
      [id],
    );
  },
};
