import express, { Express } from "express";
import request from "supertest";
import { getLoanController } from "../src/api/v1/controllers/controllers.js";
import errorHandler from "../src/api/v1/middleware/errorHandler.js";

/**
 * Section 2 asks for these checks before authentication exists.
 * The production router already applies requireAuth, so this app
 * mounts the loan controller on its own.
 */
function createLoansApp(): Express {
  const app = express();
  app.use(express.json());
  app.get("/api/v1/loans/:id", getLoanController);
  app.use(errorHandler);
  return app;
}

describe("GET /api/v1/loans/:id", () => {
  const app = createLoansApp();

  it("returns the matching loan application", async () => {
    const response = await request(app).get("/api/v1/loans/1");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Loan retrieved successfully");
    expect(response.body.data).toEqual({
      id: 1,
      applicant: "John Smith",
      amount: 50000,
      status: "pending",
      createdAt: "2025-01-10T10:00:00.000Z",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
  });

  it("returns 404 when the loan does not exist", async () => {
    const response = await request(app).get("/api/v1/loans/999");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toEqual({
      message: "Loan application not found",
      code: "LOAN_NOT_FOUND",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
  });

  it("returns 400 when the loan id is not an integer", async () => {
    const response = await request(app).get("/api/v1/loans/abc");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toEqual({
      message: "Invalid loan id",
      code: "INVALID_LOAN",
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
  });
});
