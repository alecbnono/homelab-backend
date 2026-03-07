import express from "express";
import { requireAuth } from "../../middleware/token.js";
import * as systemController from "./system.controller.js";

const systemRouter = express.Router();

systemRouter.get("/metrics", requireAuth, systemController.getMetrics);

export default systemRouter;
