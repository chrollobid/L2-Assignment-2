import { z } from "zod";

const text = (max: number) => z.string().trim().min(1, "Cannot be empty").max(max);

const fields = {
  title: text(200),
  description: text(5000),
  category: text(100),
  date: z.iso.datetime({ offset: true, message: "Must be an ISO 8601 date and time" }),
  location: text(255),
  total_seats: z.number().int().min(1, "Must be at least 1").max(2147483647),
  price: z.number().min(0, "Must be 0 or greater").max(99999999.99),
};

export const createEventSchema = z.object(fields);

export const updateEventSchema = z
  .object(fields)
  .partial()
  .refine((body) => Object.keys(body).length > 0, "At least one updatable field is required");

export const searchSchema = z.object({ search: z.string().trim().max(200).optional() });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
