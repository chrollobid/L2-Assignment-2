import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError";

type Source = "body" | "params" | "query";

/** Parsed values are stored in res.locals (req.query is read-only in Express 5). */
export const validate =
  (schemas: Partial<Record<Source, ZodType>>): RequestHandler =>
  (req, res, next) => {
    for (const [source, schema] of Object.entries(schemas) as [Source, ZodType][]) {
      const result = schema.safeParse(req[source] ?? {});
      if (!result.success) {
        throw new AppError(
          400,
          "Validation Error",
          result.error.issues.map((issue) => ({
            field: issue.path.join(".") || source,
            message: issue.message,
          })),
        );
      }
      res.locals[source] = result.data;
    }
    next();
  };
