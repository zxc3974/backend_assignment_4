import express, { Express } from "express";
import request from "supertest";
import { updateLoanController } from "../src/api/v1/controllers/controllers.js";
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
  app.put("/api/v1/loans/:id", updateLoanController);
  app.use(errorHandler);
  return app;
}

describe("PUT /api/v1/loans/:id", () => {
  const app = createLoansApp();
  const originalLoans: Loan[] = loanData.map((loan) => ({ ...loan }));

  afterEach(() => {
    loanData.splice(
      0,
      loanData.length,
      ...originalLoans.map((loan) => ({ ...loan }))
    );
  });

  it("updates the loan status", async () => {
    const response = await request(app)
      .put("/api/v1/loans/1")
      .send({ status: "under_review" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Loan application updated");
    expect(response.body.data).toEqual({
      id: 1,
      applicant: "John Smith",
      amount: 50000,
      status: "under_review",
      createdAt: "2025-01-10T10:00:00.000Z",
    });
    expect(loanData[0].status).toBe("under_review");
  });

  it("returns 400 when the status is not allowed", async () => {
    const response = await request(app)
      .put("/api/v1/loans/1")
      .send({ status: "approved" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toEqual({
      message: "Invalid loan status",
      code: "INVALID_LOAN",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
    expect(loanData[0].status).toBe("pending");
  });

  it("returns 404 when the loan does not exist", async () => {
    const response = await request(app)
      .put("/api/v1/loans/999")
      .send({ status: "flagged" });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toEqual({
      message: "Loan application not found",
      code: "LOAN_NOT_FOUND",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
  });
});
