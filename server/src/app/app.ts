import express from "express";
import type { Application } from "express";
import cors from "cors";
import helmet from "helmet";

import authRouter from "../features/auth/auth.routes.js";

const app: Application = express();

// 1. Global Middleware
app.use(helmet()); // Security headers
app.use(cors());
app.use(express.json());

// 2. Feature Routes
app.use("/auth", authRouter);

export default app;
