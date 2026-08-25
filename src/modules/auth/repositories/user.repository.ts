import { query, queryOne } from "@/lib/db/client";
import type { User } from "@/modules/auth/types";

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  email_verified_at: Date | null;
  status: "active" | "disabled";
  created_at: Date;
  updated_at: Date;
};

function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    name: row.name,
    emailVerifiedAt: row.email_verified_at,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export type CreateUserInput = {
  email: string;
  passwordHash: string;
  name: string;
};

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(input: CreateUserInput): Promise<User>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
  markEmailVerified(userId: string): Promise<void>;
}

export const userRepository: UserRepository = {
  async findByEmail(email) {
    const row = await queryOne<UserRow>("SELECT * FROM users WHERE email = $1", [email]);
    return row ? rowToUser(row) : null;
  },

  async findById(id) {
    const row = await queryOne<UserRow>("SELECT * FROM users WHERE id = $1", [id]);
    return row ? rowToUser(row) : null;
  },

  async create(input) {
    const rows = await query<UserRow>(
      `INSERT INTO users (email, password_hash, name)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [input.email, input.passwordHash, input.name],
    );
    const row = rows[0];
    if (!row) throw new Error("Failed to create user");
    return rowToUser(row);
  },

  async updatePasswordHash(userId, passwordHash) {
    await query("UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1", [
      userId,
      passwordHash,
    ]);
  },

  async markEmailVerified(userId) {
    await query(
      "UPDATE users SET email_verified_at = now(), updated_at = now() WHERE id = $1 AND email_verified_at IS NULL",
      [userId],
    );
  },
};
