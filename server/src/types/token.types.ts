import type { Request } from "express";

export interface AuthRequest extends Request {
  user?: any;
}

export interface TokenPayload {
  id: number;
  username: string;
  email: string;
}

export interface User extends TokenPayload {
  created_at: Date;
}

export interface DbUser extends User {
  password_hash: string;
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, "password_hash">;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export interface RefreshToken {
  id: string;
  user_id: number;
  token: string;
}
