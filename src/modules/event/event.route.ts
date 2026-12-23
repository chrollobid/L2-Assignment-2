import { Router } from "express";
import { auth, requireRole } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamSchema } from "../../utils/schemas";
import * as eventController from "./event.controller";
import { createEventSchema, searchSchema, updateEventSchema } from "./event.validation";

export const eventRouter = Router();

eventRouter.post("/", auth, requireRole("organizer"), validate({ body: createEventSchema }), eventController.createEvent);
eventRouter.get("/", validate({ query: searchSchema }), eventController.getEvents);
eventRouter.get("/:id", validate({ params: idParamSchema }), eventController.getEvent);
// Ownership is checked in the service, after the 404 check, as the spec requires
eventRouter.patch("/:id", auth, validate({ params: idParamSchema, body: updateEventSchema }), eventController.updateEvent);
eventRouter.delete("/:id", auth, validate({ params: idParamSchema }), eventController.deleteEvent);
