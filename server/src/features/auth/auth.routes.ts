import express from "express";
import * as authController from "./auth.controller.js";
import { authenticateToken } from "../../middleware/token.js";

const authRouter = express.Router();

authRouter.post("/register", authController.registerUser);
authRouter.post("/login", authenticateToken, authController.loginUser);

export default authRouter;
