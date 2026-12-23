import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z.number().int().positive().max(2147483647),
  tickets_booked: z.number().int().min(1, "Must be at least 1").max(2147483647),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
