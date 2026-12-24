# EventHive API

Event and ticket booking REST API with seat inventory and role-based access.

- **Live URL:** https://eventhive-lac.vercel.app/
- **Interview video:** https://drive.google.com/drive/folders/1do_VmpcXWTMLmk7KtwnZq1PS90mUR_Co?usp=sharing

## Tech stack

Node.js, TypeScript (strict), Express 5, PostgreSQL (`pg`, raw parameterized SQL), bcrypt, JWT, Zod.

Layers: route → controller → service → repository. Only repositories run SQL.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values.
3. Tables are created automatically when the server starts.
4. `npm run dev` for development, or `npm run build && npm start`.

## Environment variables

| Name             | Example                                          |
| ---------------- | ------------------------------------------------ |
| `DATABASE_URL`   | `postgresql://user:pass@host/db?sslmode=require` |
| `JWT_SECRET`     | a long random string                             |
| `JWT_EXPIRES_IN` | `7d`                                             |
| `PORT`           | `5000`                                           |

## API

Base path: `/api/v1`. Protected routes need `Authorization: Bearer <token>` (or just the token).

| Method | Path                   | Access        | Body / query                                                                   |
| ------ | ---------------------- | ------------- | ------------------------------------------------------------------------------ |
| POST   | `/auth/signup`         | Public        | `name`, `email`, `password`, `role?` (`attendee` default, `organizer`)         |
| POST   | `/auth/login`          | Public        | `email`, `password`                                                            |
| POST   | `/events`              | Organizer     | `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` |
| GET    | `/events`              | Public        | `?search=` (title or description)                                              |
| GET    | `/events/:id`          | Public        |                                                                                |
| PATCH  | `/events/:id`          | Owner         | any event field, at least one                                                  |
| DELETE | `/events/:id`          | Owner         | blocked while confirmed bookings exist                                         |
| POST   | `/bookings`            | Logged in     | `event_id`, `tickets_booked`                                                   |
| GET    | `/bookings`            | Logged in     | own bookings, newest first                                                     |
| PATCH  | `/bookings/:id/cancel` | Booking owner |                                                                                |

Success: `{ "success": true, "message": "...", "data": ... }`

Error: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` (`errors` appears on validation failures)

Status codes: 400 invalid input or business rule, 401 bad or missing token, 403 not allowed, 404 not found, 409 conflict, 500 server error.
