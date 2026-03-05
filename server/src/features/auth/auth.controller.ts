import * as authService from "./auth.service.js";
import type { Request, Response } from "express";

export async function registerUser(req: Request, res: Response): Promise<void> {
  const { username, email, password } = req.body;

  try {
    const newUser = await authService.registerUser(username, email, password);

    res.status(201).json(newUser);
  } catch (error: any) {
    res.status(error.status || 500).json({ error: error.message || "Internal server error" });
  }
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body;

  try {
    const user = await authService.loginUser(username, password);

    res.status(200).json(user);
  } catch (error: any) {
    res.status(error.status || 500).json({ error: error.message || "Internal server error" });
  }
}

export async function refreshToken(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    res.status(400).json({ error: "Refresh token required" });
    return;
  }

  try {
    const tokens = await authService.refreshAccessToken(refreshToken);

    res.status(200).json(tokens);
  } catch (error: any) {
    res.status(error.status || 500).json({ error: error.message || "Internal server error" });
  }
}

export async function logoutUser(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    res.status(400).json({ error: "Refresh token required" });
    return;
  }

  try {
    await authService.revokeRefreshToken(refreshToken);

    res.status(200).json({ message: "Logged out successfully" });
  } catch (error: any) {
    res.status(error.status || 500).json({ error: error.message || "Internal server error" });
  }
}
