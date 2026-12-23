import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import * as authService from "./auth.service";

export const signup = async (_req: Request, res: Response) => {
  const data = await authService.signup(res.locals.body);
  sendResponse(res, 201, "User registered successfully", data);
};

export const login = async (_req: Request, res: Response) => {
  const data = await authService.login(res.locals.body);
  sendResponse(res, 200, "Login successful", data);
};
