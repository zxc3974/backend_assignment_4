import express, { Express } from "express";
import request from "supertest";
import { createLoanController } from "../src/api/v1/controllers/controllers.js";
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
  app.post("/api/v1/loans", createLoanController);
  app.use(errorHandler);
  return app;
}

describe("POST /api/v1/loans", () => {
  const app = createLoansApp();
  const originalLoans: Loan[] = loanData.map((loan) => ({ ...loan }));

  afterEach(() => {
    loanData.splice(
      0,
      loanData.length,
      ...originalLoans.map((loan) => ({ ...loan }))
    );
  });

  it("creates a pending loan application", async () => {
    const response = await request(app)
      .post("/api/v1/loans")
      .send({ applicant: "  Alex Kim  ", amount: 25000 });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Loan application created");
    expect(response.body.data).toEqual({
      id: 5,
      applicant: "Alex Kim",
      amount: 25000,
      status: "pending",
      createdAt: expect.any(String),
    });
    expect(loanData).toHaveLength(5);
    expect(loanData[4]).toEqual(response.body.data);
  });

  it("returns 400 when the applicant is blank", async () => {
    const response = await request(app)
      .post("/api/v1/loans")
      .send({ applicant: "   ", amount: 25000 });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toEqual({
      message: "Applicant is required",
      code: "INVALID_LOAN",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
    expect(loanData).toHaveLength(4);
  });

  it("returns 400 when the amount is not a positive number", async () => {
    const response = await request(app)
      .post("/api/v1/loans")
      .send({ applicant: "Alex Kim", amount: 0 });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toEqual({
      message: "Amount must be a positive number",
      code: "INVALID_LOAN",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
    expect(loanData).toHaveLength(4);
  });
});
