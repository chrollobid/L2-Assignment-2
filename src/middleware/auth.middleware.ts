import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import type { Role } from "../types";
import { AppError } from "../utils/AppError";

const auth = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization?.trim();
    if (!header) throw new AppError(401, "Unauthorized access");

    const token = header.replace(/^Bearer\s+/i, "");

    let payload: string | jwt.JwtPayload;
    try {
      payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (typeof payload === "string" || typeof payload.id !== "number") {
      throw new AppError(401, "Invalid or expired token");
    }

    req.user = { id: payload.id, role: payload.role };

    if (roles.length && !roles.includes(payload.role)) {
      throw new AppError(
        403,
        "You do not have permission to perform this action",
      );
    }
    next();
  };
};

export default auth;
