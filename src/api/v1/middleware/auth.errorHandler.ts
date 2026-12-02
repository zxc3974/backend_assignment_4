import errorHandler from "./errorHandler.js";
import { NextFunction, Request, Response } from "express";
import { AuthenticationError } from "./errors.js";

export const requireAuth = (req: Request, res: Response, next: NextFunction): void=>{
    const authHearder = req.headers.authorization

    if(!authHearder){
        return next(
            new AuthenticationError(
                "Unauthorized: No token provided",
                "TOKEN_NOT_FOUND"
            )
        )
    }
    next()
}