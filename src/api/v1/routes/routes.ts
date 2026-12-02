import { Router, Request, Express } from "express";
import { requireAuth } from "../middleware/auth.errorHandler.js";
import { getLoansController } from "../controllers/controllers.js";

export const router = Router()

router.get("/loans", requireAuth, getLoansController)