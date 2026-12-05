import { Router } from "express";
import { requireAuth } from "../middleware/auth.errorHandler.js";
import {
  getLoansController,
  signInController,
} from "../controllers/controllers.js";

export const router = Router();

router.post("/auth/signin", signInController);
router.get("/loans", requireAuth, getLoansController);
