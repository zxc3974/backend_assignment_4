import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.errorHandler.js";
import {
  createLoanController,
  deleteLoanController,
  getLoanController,
  getLoansController,
  signInController,
  updateLoanController,
} from "../controllers/controllers.js";

const loanStaff = requireRole("admin", "officer", "manager");
const loanAdmin = requireRole("admin");

export const router = Router();

router.post("/auth/signin", signInController);
router.get("/loans", requireAuth, getLoansController);
router.get("/loans/:id", requireAuth, getLoanController);
router.post("/loans", requireAuth, loanStaff, createLoanController);
router.put("/loans/:id", requireAuth, loanStaff, updateLoanController);
router.delete("/loans/:id", requireAuth, loanAdmin, deleteLoanController);
