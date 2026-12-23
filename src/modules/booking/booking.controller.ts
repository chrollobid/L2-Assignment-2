import type { Request, Response } from "express";
import { getUser } from "../../utils/getUser";
import { sendResponse } from "../../utils/sendResponse";
import * as bookingService from "./booking.service";

export const bookTickets = async (req: Request, res: Response) => {
  const data = await bookingService.bookTickets(res.locals.body, getUser(req));
  sendResponse(res, 201, "Tickets booked successfully", data);
};

export const getMyBookings = async (req: Request, res: Response) => {
  const data = await bookingService.getMyBookings(getUser(req));
  sendResponse(res, 200, "Bookings retrieved successfully", data);
};

export const cancelBooking = async (req: Request, res: Response) => {
  const data = await bookingService.cancelBooking(
    res.locals.params.id,
    getUser(req),
  );
  sendResponse(res, 200, "Booking cancelled successfully", data);
};
