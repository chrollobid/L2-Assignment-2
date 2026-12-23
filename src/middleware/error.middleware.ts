import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.errors && { errors: error.errors }),
    });
    return;
  }

  // Errors from express.json(), such as malformed JSON
  if (error.type && error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ success: false, message: "Invalid request body" });
    return;
  }

  console.error(error);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};
