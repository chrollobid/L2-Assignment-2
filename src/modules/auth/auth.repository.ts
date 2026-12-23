import { pool } from "../../config/db";
import type { SignupInput } from "./auth.validation";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

export const findByEmail = async (email: string) => {
  const { rows } = await pool.query<UserRow>(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email],
  );
  return rows[0];
};

export const findPublicById = async (id: number) => {
  const { rows } = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [id],
  );
  return rows[0];
};

export const create = async (user: SignupInput) => {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [user.name, user.email, user.password, user.role],
  );
  return rows[0];
};
