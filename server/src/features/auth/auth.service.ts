import bcrypt from "bcrypt";
import pool from "../../app/db.js";
import { AppError } from "../../utils/AppError.js";
import type {
  OAuthTokens,
  User,
  DbUser,
  TokenPayload,
} from "../../types/token.types.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../middleware/token.js";

const SALT_ROUNDS = 10;

export async function registerUser(
  username: string,
  email: string,
  password: string,
) {
  // 1. Check if user already exists (Efficiency: One query for both)
  const existingUserQuery =
    "SELECT username, email FROM users WHERE username = $1 OR email = $2 LIMIT 1";
  const existingUser = await pool.query(existingUserQuery, [username, email]);

  if (existingUser.rows.length > 0) {
    const matched = existingUser.rows[0] as DbUser;
    if (matched.username === username) {
      throw new AppError("Username is already taken", 409);
    }
    if (matched.email === email) {
      throw new AppError("Email is already registered", 409);
    }
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const query = `
      INSERT INTO users (username, email, password_hash) 
      VALUES ($1, $2, $3) 
      RETURNING id, username, email, created_at
    `;

  const result = await pool.query(query, [username, email, hashedPassword]);

  return result.rows[0];
}

export async function loginUser(
  username: string,
  password: string,
): Promise<OAuthTokens> {
  // 1. Fetch user by username or email
  const query = `SELECT * FROM users WHERE username = $1 or email = $1 LIMIT 1`;
  const result = await pool.query(query, [username]);

  if (result.rows.length === 0) {
    throw new AppError("Username or Email not found", 401);
  }

  const user = result.rows[0] as DbUser;

  // 2. Compare passwords
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError("Invalid Credentials", 401);
  }

  // 3. Generate JWT
  const payload: TokenPayload = {
    id: user.id,
    username: user.username,
    email: user.email,
  };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // 4. Store refresh token in DB
  await storeRefreshToken(user.id, refreshToken);

  // 5. Return user (excluding password) and tokens
  const { password_hash, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, accessToken, refreshToken };
}

export async function storeRefreshToken(
  userId: number,
  token: string,
): Promise<void> {
  const expiryHours = parseInt(
    process.env.REFRESH_TOKEN_EXPIRY?.replace("h", "") || "168",
  );
  const query = `
    INSERT INTO refresh_tokens (user_id, token, expires_at)
    VALUES ($1, $2, NOW() + INTERVAL '1 hour' * $3)
  `;
  await pool.query(query, [userId, token, expiryHours]);
}

export async function validateRefreshToken(
  token: string,
): Promise<TokenPayload | null> {
  const query = `
    SELECT rt.id, rt.user_id, u.id, u.username, u.email
    FROM refresh_tokens rt
    JOIN users u ON rt.user_id = u.id
    WHERE rt.token = $1 AND rt.expires_at > NOW()
    LIMIT 1
  `;
  const result = await pool.query(query, [token]);

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  return { id: row.id, username: row.username, email: row.email };
}

export async function revokeRefreshToken(token: string): Promise<void> {
  const query = `DELETE FROM refresh_tokens WHERE token = $1`;
  await pool.query(query, [token]);
}

export async function refreshAccessToken(
  refreshToken: string,
): Promise<{ accessToken: string }> {
  const payload = await validateRefreshToken(refreshToken);
  if (!payload) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const accessToken = generateAccessToken(payload);
  return { accessToken };
}
