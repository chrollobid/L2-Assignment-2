import { withTransaction } from "../../repositories/transaction";
import { AppError } from "../../utils/AppError";
import * as eventRepository from "../event/event.repository";
import * as bookingRepository from "./booking.repository";
import type { CreateBookingInput } from "./booking.validation";

type User = NonNullable<Express.Request["user"]>;

export const bookTickets = (
  { event_id, tickets_booked }: CreateBookingInput,
  user: User,
) =>
  withTransaction(async (client) => {
    const event = await eventRepository.findByIdForUpdate(event_id, client);
    if (!event) throw new AppError(404, "Event not found");
    if (event.organizer_id === user.id) {
      throw new AppError(403, "Organizers cannot book their own events");
    }
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(400, "This event has already passed");
    }
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    await eventRepository.adjustSeats(event_id, -tickets_booked, client);
    return bookingRepository.create(
      {
        eventId: event_id,
        attendeeId: user.id,
        tickets: tickets_booked,
        price: event.price,
      },
      client,
    );
  });

export const getMyBookings = (user: User) =>
  bookingRepository.findByAttendee(user.id);

export const cancelBooking = (id: number, user: User) =>
  withTransaction(async (client) => {
    const found = await bookingRepository.findById(id, client);
    if (!found) throw new AppError(404, "Booking not found");
    if (found.attendee_id !== user.id) {
      throw new AppError(403, "You can only cancel your own bookings");
    }

    // Lock the event (same order as booking), then re-read the latest status
    const event = await eventRepository.findByIdForUpdate(
      found.event_id,
      client,
    );
    const booking = await bookingRepository.findById(id, client);
    if (!event || !booking) throw new AppError(404, "Booking not found");

    if (booking.status === "cancelled")
      throw new AppError(409, "Booking is already cancelled");
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(400, "This event has already passed");
    }

    await eventRepository.adjustSeats(event.id, booking.tickets_booked, client);
    return bookingRepository.markCancelled(id, client);
  });
