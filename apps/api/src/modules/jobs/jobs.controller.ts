import type { Request, Response } from "express";
import {
  CreateJobSchema,
  UpdateJobSchema,
  ListJobsQuerySchema,
  IdParamSchema,
} from "@applypilot/shared";
import { parse } from "../../lib/validation.js";
import { getCurrentUserId } from "../../lib/current-user.js";
import { jobsService } from "./jobs.service.js";

export const jobsController = {
  async list(req: Request, res: Response) {
    const query = parse(ListJobsQuerySchema, req.query);
    const userId = await getCurrentUserId();
    res.json(await jobsService.list(userId, query));
  },

  async get(req: Request, res: Response) {
    const { id } = parse(IdParamSchema, req.params);
    const userId = await getCurrentUserId();
    res.json(await jobsService.get(userId, id));
  },

  async create(req: Request, res: Response) {
    const input = parse(CreateJobSchema, req.body);
    const userId = await getCurrentUserId();
    const job = await jobsService.create(userId, input);
    res.status(201).json(job);
  },

  async update(req: Request, res: Response) {
    const { id } = parse(IdParamSchema, req.params);
    const input = parse(UpdateJobSchema, req.body);
    const userId = await getCurrentUserId();
    res.json(await jobsService.update(userId, id, input));
  },

  async remove(req: Request, res: Response) {
    const { id } = parse(IdParamSchema, req.params);
    const userId = await getCurrentUserId();
    await jobsService.remove(userId, id);
    res.status(204).end();
  },
};
