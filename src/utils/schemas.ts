import { z } from "zod";

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Id must be a positive integer")
    .transform(Number)
    .pipe(z.number().max(2147483647, "Id is too large")),
});
