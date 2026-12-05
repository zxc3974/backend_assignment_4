import { NextFunction, Request, Response } from "express";
import { loanData } from "../../../data/loans.js";
import { AuthenticationError } from "../middleware/errors.js";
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
