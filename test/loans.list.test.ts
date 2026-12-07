import express, { Express } from "express";
import request from "supertest";
import { getLoansController } from "../src/api/v1/controllers/controllers.js";
import errorHandler from "../src/api/v1/middleware/errorHandler.js";

/**
 * Section 2 asks for these checks before authentication exists.
 * The production router already applies requireAuth, so this app
 * mounts the loan controller on its own.
 */
function createLoansApp(): Express {
  const app = express();
  app.use(express.json());
  app.get("/api/v1/loans", getLoansController);
  app.use(errorHandler);
  return app;
}

describe("GET /api/v1/loans", () => {
  it("returns every loan application", async () => {
    const response = await request(createLoansApp()).get("/api/v1/loans");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Loans retrieved successfully");
    expect(response.body.count).toBe(4);
    expect(response.body.data).toEqual([
      {
        id: 1,
        applicant: "John Smith",
        amount: 50000,
        status: "pending",
        createdAt: "2025-01-10T10:00:00.000Z",
      },
      {
        id: 2,
        applicant: "Sarah Johnson",
        amount: 150000,
        status: "under_review",
        createdAt: "2025-01-08T10:00:00.000Z",
      },
      {
        id: 3,
        applicant: "Michael Chen",
        amount: 500000,
        status: "pending",
        createdAt: "2025-01-05T10:00:00.000Z",
      },
      {
        id: 4,
        applicant: "Emily Williams",
        amount: 1000000,
        status: "flagged",
        createdAt: "2025-01-03T10:00:00.000Z",
      },
    ]);
    expect(response.body.timestamp).toEqual(expect.any(String));
  });
});
