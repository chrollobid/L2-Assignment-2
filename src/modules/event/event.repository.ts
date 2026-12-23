import { pool } from "../../config/db";
import type { Queryable } from "../../repositories/transaction";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

export interface EventRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

const COLUMNS = `id, title, description, category, date, location, total_seats,
  available_seats, price, organizer_id, created_at, updated_at`;

// Only these names can ever appear in the dynamic SET clause
const UPDATABLE = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
  "available_seats",
] as const;

export const create = async (input: CreateEventInput, organizerId: number) => {
  const { rows } = await pool.query<EventRow>(
    `INSERT INTO events (title, description, category, date, location,
       total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING ${COLUMNS}`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ],
  );
  return rows[0]!;
};

export const findAll = async (search?: string) => {
  const values: string[] = [];
  let where = "";
  if (search) {
    // Escape LIKE wildcards so "%" and "_" are matched literally
    values.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
    where = "WHERE title ILIKE $1 OR description ILIKE $1";
  }
  const { rows } = await pool.query<EventRow>(
    `SELECT ${COLUMNS} FROM events ${where} ORDER BY created_at DESC, id DESC`,
    values,
  );
  return rows;
};

export const findById = async (id: number, db: Queryable = pool) => {
  const { rows } = await db.query<EventRow>(
    `SELECT ${COLUMNS} FROM events WHERE id = $1`,
    [id],
  );
  return rows[0];
};

/** Locks the row until the transaction ends, so seat counts cannot race. */
export const findByIdForUpdate = async (id: number, db: Queryable) => {
  const { rows } = await db.query<EventRow>(
    `SELECT ${COLUMNS} FROM events WHERE id = $1 FOR UPDATE`,
    [id],
  );
  return rows[0];
};

export const update = async (
  id: number,
  changes: UpdateEventInput & { available_seats?: number },
  db: Queryable,
) => {
  const keys = UPDATABLE.filter((key) => changes[key] !== undefined);
  const set = keys.map((key, index) => `${key} = $${index + 1}`);
  const { rows } = await db.query<EventRow>(
    `UPDATE events SET ${set.join(", ")}, updated_at = NOW()
     WHERE id = $${keys.length + 1}
     RETURNING ${COLUMNS}`,
    [...keys.map((key) => changes[key]), id],
  );
  return rows[0]!;
};

export const adjustSeats = async (id: number, delta: number, db: Queryable) => {
  await db.query(
    "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
    [delta, id],
  );
};

export const remove = async (id: number, db: Queryable) => {
  await db.query("DELETE FROM events WHERE id = $1", [id]);
};
