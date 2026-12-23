import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamSchema } from "../../utils/schemas";
import * as bookingController from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

export const bookingRouter = Router();

bookingRouter.use(auth);
bookingRouter.post(
  "/",
  validate({ body: createBookingSchema }),
  bookingController.bookTickets,
);
bookingRouter.get("/", bookingController.getMyBookings);
bookingRouter.patch(
  "/:id/cancel",
  validate({ params: idParamSchema }),
  bookingController.cancelBooking,
);
