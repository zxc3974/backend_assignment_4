import { NextFunction, Request, Response } from "express";
import { AuthenticationError, AuthorizationError } from "./errors.js";
import { auth } from "../../../config/firebaseConfig.js";
import { userRoles } from "../../../data/users.js";

export interface AuthRequestUser {
  email: string;
  localId: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthRequestUser;
    }
  }
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next(
        new AuthenticationError(
          "Unauthorized: No token provided",
          "TOKEN_NOT_FOUND"
        )
      );
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return next(
        new AuthenticationError(
          "Unauthorized: No token provided",
          "TOKEN_NOT_FOUND"
        )
      );
    }

    const decoded = await auth.verifyIdToken(token);

    const email = decoded.email ?? "";
    req.user = {
      email,
      localId: decoded.uid,
      role:
        (decoded.role as string | undefined) ??
        userRoles[email] ??
        "customer",
    };

    next();
  } catch {
    next(
      new AuthenticationError(
        "Unauthorized: Invalid or expired token",
        "INVALID_TOKEN"
      )
    );
  }
};

export const requireRole = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const role = req.user?.role;

    if (!role || !roles.includes(role)) {
      return next(
        new AuthorizationError(
          "Forbidden: Insufficient role",
          "INSUFFICIENT_ROLE"
        )
      );
    }

    next();
  };
};
