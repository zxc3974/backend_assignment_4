import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.errorHandler.js";
import {
  createLoanController,
  getLoansController,
  signInController,
  updateLoanController,
} from "../controllers/controllers.js";

const loanStaff = requireRole("admin", "officer", "manager");

export const router = Router();

router.post("/auth/signin", signInController);
router.get("/loans", requireAuth, getLoansController);
router.post("/loans", requireAuth, loanStaff, createLoanController);
router.put("/loans/:id", requireAuth, loanStaff, updateLoanController);
