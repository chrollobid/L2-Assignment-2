import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

export const auth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization?.trim();
  if (!header) throw new AppError(401, "Unauthorized access");

  // Accepts both "Bearer <token>" and "<token>"
  const token = header.replace(/^Bearer\s+/i, "");

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }

  if (typeof payload === "string" || typeof payload.id !== "number") {
    throw new AppError(401, "Invalid or expired token");
  }

  req.user = { id: payload.id, role: payload.role };
  next();
};

export const requireRole =
  (...roles: ("attendee" | "organizer")[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "You do not have permission to perform this action");
    }
    next();
  };
