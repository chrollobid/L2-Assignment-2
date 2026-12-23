import type { Request, Response } from "express";
import { getUser } from "../../utils/getUser";
import { sendResponse } from "../../utils/sendResponse";
import * as eventService from "./event.service";

export const createEvent = async (req: Request, res: Response) => {
  const data = await eventService.createEvent(res.locals.body, getUser(req));
  sendResponse(res, 201, "Event created successfully", data);
};

export const getEvents = async (_req: Request, res: Response) => {
  const data = await eventService.getEvents(res.locals.query.search);
  sendResponse(res, 200, "Events retrieved successfully", data);
};

export const getEvent = async (_req: Request, res: Response) => {
  const data = await eventService.getEvent(res.locals.params.id);
  sendResponse(res, 200, "Event retrieved successfully", data);
};

export const updateEvent = async (req: Request, res: Response) => {
  const data = await eventService.updateEvent(res.locals.params.id, res.locals.body, getUser(req));
  sendResponse(res, 200, "Event updated successfully", data);
};

export const deleteEvent = async (req: Request, res: Response) => {
  await eventService.deleteEvent(res.locals.params.id, getUser(req));
  sendResponse(res, 200, "Event deleted successfully", null);
};
