import { withTransaction } from "../../repositories/transaction";
import { AppError } from "../../utils/AppError";
import * as userRepository from "../auth/auth.repository";
import * as bookingRepository from "../booking/booking.repository";
import * as eventRepository from "./event.repository";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

type User = NonNullable<Express.Request["user"]>;

const notFound = () => new AppError(404, "Event not found");

const assertOwner = (organizerId: number, user: User) => {
  if (user.role !== "organizer" || organizerId !== user.id) {
    throw new AppError(403, "You are not allowed to modify this event");
  }
};

export const createEvent = (input: CreateEventInput, user: User) =>
  eventRepository.create(input, user.id);

export const getEvents = (search?: string) => eventRepository.findAll(search);

export const getEvent = async (id: number) => {
  const event = await eventRepository.findById(id);
  if (!event) throw notFound();

  const organizer = await userRepository.findPublicById(event.organizer_id);
  const { created_at, updated_at, ...rest } = event;
  return { ...rest, organizer, created_at, updated_at };
};

export const updateEvent = (id: number, input: UpdateEventInput, user: User) =>
  withTransaction(async (client) => {
    const event = await eventRepository.findByIdForUpdate(id, client);
    if (!event) throw notFound();
    assertOwner(event.organizer_id, user);

    if (input.total_seats === undefined) return eventRepository.update(id, input, client);

    const sold = await bookingRepository.countSoldTickets(id, client);
    if (input.total_seats < sold) {
      throw new AppError(400, "Total seats cannot be lower than tickets already sold");
    }
    return eventRepository.update(
      id,
      { ...input, available_seats: input.total_seats - sold },
      client,
    );
  });

export const deleteEvent = (id: number, user: User) =>
  withTransaction(async (client) => {
    const event = await eventRepository.findByIdForUpdate(id, client);
    if (!event) throw notFound();
    assertOwner(event.organizer_id, user);

    if ((await bookingRepository.countSoldTickets(id, client)) > 0) {
      throw new AppError(400, "Cannot delete an event with confirmed bookings");
    }
    await eventRepository.remove(id, client);
  });
