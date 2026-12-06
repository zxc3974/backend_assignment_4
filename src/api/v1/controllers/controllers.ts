import { NextFunction, Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants.js";
import { loanData } from "../../../data/loans.js";
import { Loan, LoanStatus } from "../types/loans.js";
import { AuthenticationError, ServiceError } from "../middleware/errors.js";
import { successResponse } from "../models/responseModel.js";

interface FirebaseSignInResponse {
  idToken: string;
  email: string;
  localId: string;
  expiresIn: string;
  refreshToken: string;
  error?: {
    message: string;
  };
}

/**
 * POST /auth/signin
 * Signs in with Firebase Auth and returns a real JWT idToken.
 */
export const signInController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return next(
        new AuthenticationError(
          "Email and password are required",
          "INVALID_CREDENTIALS"
        )
      );
    }

    const apiKey = process.env.FIREBASE_API_KEY;
    if (!apiKey) {
      return next(
        new AuthenticationError(
          "Server missing FIREBASE_API_KEY",
          "AUTH_CONFIG_ERROR"
        )
      );
    }

    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true,
        }),
      }
    );

    const data = (await response.json()) as FirebaseSignInResponse;

    if (!response.ok || data.error) {
      return next(
        new AuthenticationError(
          "Invalid email or password",
          "INVALID_CREDENTIALS"
        )
      );
    }

    res.status(200).json({
      idToken: data.idToken,
      email: data.email,
      localId: data.localId,
      expiresIn: data.expiresIn,
      refreshToken: data.refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /loans
 */
export const getLoansController = (req: Request, res: Response): void => {
  res
    .status(200)
    .json(successResponse("Loans retrieved successfully", loanData));
};

/**
 * GET /loans/:id
 * Returns one loan. Caller must already be authenticated.
 */
export const getLoanController = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return next(
        new ServiceError(
          "Invalid loan id",
          "INVALID_LOAN",
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    const loan = loanData.find((item) => item.id === id);
    if (!loan) {
      return next(
        new ServiceError(
          "Loan application not found",
          "LOAN_NOT_FOUND",
          HTTP_STATUS.NOT_FOUND
        )
      );
    }

    res
      .status(HTTP_STATUS.OK)
      .json(successResponse("Loan retrieved successfully", loan));
  } catch (err) {
    next(err);
  }
};

const loanStatuses: LoanStatus[] = ["pending", "under_review", "flagged"];

/**
 * POST /loans
 * Creates a loan. Caller must already be authenticated as admin, officer, or manager.
 */
export const createLoanController = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { applicant, amount } = req.body ?? {};

    if (typeof applicant !== "string" || !applicant.trim()) {
      return next(
        new ServiceError(
          "Applicant is required",
          "INVALID_LOAN",
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return next(
        new ServiceError(
          "Amount must be a positive number",
          "INVALID_LOAN",
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    const nextId =
      loanData.reduce((max, loan) => Math.max(max, loan.id), 0) + 1;

    const loan: Loan = {
      id: nextId,
      applicant: applicant.trim(),
      amount,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    loanData.push(loan);

    res.status(HTTP_STATUS.CREATED).json({
      message: "Loan application created",
      data: loan,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /loans/:id
 * Updates a loan status. Caller must already be authenticated as staff.
 */
export const updateLoanController = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return next(
        new ServiceError(
          "Invalid loan id",
          "INVALID_LOAN",
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    const loan = loanData.find((item) => item.id === id);
    if (!loan) {
      return next(
        new ServiceError(
          "Loan application not found",
          "LOAN_NOT_FOUND",
          HTTP_STATUS.NOT_FOUND
        )
      );
    }

    const { status } = req.body ?? {};
    if (!loanStatuses.includes(status)) {
      return next(
        new ServiceError(
          "Invalid loan status",
          "INVALID_LOAN",
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    loan.status = status;

    res.status(HTTP_STATUS.OK).json({
      message: "Loan application updated",
      data: loan,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /loans/:id
 * Deletes a loan. Caller must already be authenticated as admin.
 */
export const deleteLoanController = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return next(
        new ServiceError(
          "Invalid loan id",
          "INVALID_LOAN",
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }

    const index = loanData.findIndex((item) => item.id === id);
    if (index === -1) {
      return next(
        new ServiceError(
          "Loan application not found",
          "LOAN_NOT_FOUND",
          HTTP_STATUS.NOT_FOUND
        )
      );
    }

    loanData.splice(index, 1);

    res.sendStatus(HTTP_STATUS.NO_CONTENT);
  } catch (err) {
    next(err);
  }
};
