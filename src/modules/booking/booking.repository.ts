import { pool } from "../../config/db";
import type { Queryable } from "../../repositories/transaction";
export interface BookingRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

const COLUMNS = `id, event_id, attendee_id, tickets_booked, total_price,
  status, created_at, updated_at`;

export const countSoldTickets = async (eventId: number, db: Queryable) => {
  const { rows } = await db.query<{ sold: string }>(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
     FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return Number(rows[0]!.sold);
};

export const create = async (
  booking: {
    eventId: number;
    attendeeId: number;
    tickets: number;
    price: string;
  },
  db: Queryable,
) => {
  // Money is multiplied by PostgreSQL to avoid floating point errors
  const { rows } = await db.query<BookingRow>(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3::int, $3::int * $4::numeric)
     RETURNING ${COLUMNS}`,
    [booking.eventId, booking.attendeeId, booking.tickets, booking.price],
  );
  return rows[0]!;
};

export const findById = async (id: number, db: Queryable = pool) => {
  const { rows } = await db.query<BookingRow>(
    `SELECT ${COLUMNS} FROM bookings WHERE id = $1`,
    [id],
  );
  return rows[0];
};

export const findByAttendee = async (attendeeId: number) => {
  const { rows } = await pool.query(
    `SELECT b.id,
            json_build_object('id', e.id, 'title', e.title, 'date', e.date,
                              'location', e.location) AS event,
            b.tickets_booked, b.total_price, b.status, b.created_at
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );
  // json_build_object returns the date as text; normalise it to ISO like elsewhere
  return rows.map((row) => ({
    ...row,
    event: { ...row.event, date: new Date(row.event.date).toISOString() },
  }));
};

export const markCancelled = async (id: number, db: Queryable) => {
  const { rows } = await db.query<BookingRow>(
    `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1 RETURNING ${COLUMNS}`,
    [id],
  );
  return rows[0]!;
};
