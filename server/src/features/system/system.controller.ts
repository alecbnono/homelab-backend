import * as systemService from "./system.service.js";
import type { Request, Response } from "express";

export async function getMetrics(req: Request, res: Response): Promise<void> {
  try {
    const metrics = await systemService.getSystemMetrics();
    res.status(200).json(metrics);
  } catch (error: any) {
    res.status(error.status || 500).json({ error: error.message || "Internal server error" });
  }
}
