import type { Request } from "express";
import { AppError } from "./AppError";

export const getUser = (req: Request) => {
  if (!req.user) throw new AppError(401, "Unauthorized access");
  return req.user;
};
