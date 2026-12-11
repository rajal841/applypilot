import { Router } from "express";
import { jobsController } from "./jobs.controller.js";

export const jobsRouter = Router();

jobsRouter.get("/jobs", jobsController.list);
jobsRouter.get("/jobs/:id", jobsController.get);
jobsRouter.post("/jobs", jobsController.create);
jobsRouter.patch("/jobs/:id", jobsController.update);
jobsRouter.delete("/jobs/:id", jobsController.remove);
