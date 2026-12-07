import express, { Express } from "express";
import request from "supertest";
import { deleteLoanController } from "../src/api/v1/controllers/controllers.js";
import errorHandler from "../src/api/v1/middleware/errorHandler.js";
import { loanData } from "../src/data/loans.js";
import { Loan } from "../src/api/v1/types/loans.js";

/**
 * Section 2 asks for these checks before authentication exists.
 * The production router already applies requireAuth, so this app
 * mounts the loan controller on its own.
 */
function createLoansApp(): Express {
  const app = express();
  app.use(express.json());
  app.delete("/api/v1/loans/:id", deleteLoanController);
  app.use(errorHandler);
  return app;
}

describe("DELETE /api/v1/loans/:id", () => {
  const app = createLoansApp();
  const originalLoans: Loan[] = loanData.map((loan) => ({ ...loan }));

  afterEach(() => {
    loanData.splice(
      0,
      loanData.length,
      ...originalLoans.map((loan) => ({ ...loan }))
    );
  });

  it("deletes the loan application", async () => {
    const response = await request(app).delete("/api/v1/loans/1");

    expect(response.status).toBe(204);
    expect(response.text).toBe("");
    expect(loanData.map((loan) => loan.id)).toEqual([2, 3, 4]);
  });

  it("returns 404 when the loan does not exist", async () => {
    const response = await request(app).delete("/api/v1/loans/999");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toEqual({
      message: "Loan application not found",
      code: "LOAN_NOT_FOUND",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
    expect(loanData).toHaveLength(4);
  });
});
