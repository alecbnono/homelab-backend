import bcrypt from "bcrypt";
import pool from "../../app/db.js";
import jwt from "jsonwebtoken";
import type { LoginResponse, User } from "./auth.types.js";
import { AppError } from "../../utils/AppError.js";
import { JWT_SECRET } from "../../app/server.js";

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
    const matched = existingUser.rows[0];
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
): Promise<LoginResponse | null> {
  // 1. Fetch user by username or email
  const query = `SELECT * FROM users WHERE username = $1 or email = $1 LIMIT 1`;
  const result = await pool.query(query, [username]);

  if (result.rows.length === 0) {
    throw new AppError("Username or Email not found", 401);
  }

  const user = result.rows[0];

  // 2. Compare passwords
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError("Invalid Credentials", 401);
  }

  // 3. Generate JWT
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: "24h",
  });

  // 4. Return user (excluding password) and token
  const { password_hash, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
}
