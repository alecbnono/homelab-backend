import * as authService from "./auth.service.js";
import type { Request, Response } from "express";

export async function registerUser(req: Request, res: Response): Promise<void> {
  const { username, email, password } = req.body;

  try {
    const newUser = await authService.registerUser(username, email, password);

    res.status(201).json(newUser);
  } catch (error: any) {
    res.status(error.status).json({ error: error.message });
  }
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body;

  try {
    const user = await authService.loginUser(username, password);

    res.status(201).json(user);
  } catch (error: any) {
    res.status(error.status).json({ error: error.message });
  }
}
