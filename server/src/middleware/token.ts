import type { Request, Response, NextFunction } from "express";
import type { AuthRequest, TokenPayload } from "../types/token.types.js";
import jwt from "jsonwebtoken";

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Authentication token required" });
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);

    req.user = decoded;

    return next();
  } catch (error) {
    // 4. If the token is expired or tampered with, STOP them here.
    return res.status(403).json({ message: "Invalid or expired token" });
  }
}

export function checkAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);

    req.user = decoded;
  } catch (error) {
    // dont catch any errors, next function will deal with that
    // (since this is optionalAuth)
  }
  return next();
}

export function generateAccessToken(user: TokenPayload): string {
  return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET!, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY! as any,
  });
}

export function generateRefreshToken(user: TokenPayload): string {
  return jwt.sign(user, process.env.REFRESH_TOKEN_SECRET!, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY! as any,
  });
}
