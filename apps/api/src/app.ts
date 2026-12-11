import express from "express";
import { config } from "./config.js";
import { requestLogger } from "./middleware/request-logger.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { errorHandler } from "./middleware/error-handler.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { debugRouter } from "./modules/debug/debug.routes.js";
import { jobsRouter } from "./modules/jobs/jobs.routes.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by"); // don't advertise "Express" to attackers

  // 1. Runs FIRST for every request
  app.use(requestLogger); // request ID + logging
  app.use(express.json({ limit: "1mb" })); // parse JSON bodies (Day 6 needs this)

  // 2. Routes
  app.use(healthRouter);
  app.use("/api/v1", jobsRouter);
  if (config.NODE_ENV === "development") {
    app.use(debugRouter);
  }

  // 3. Runs LAST: nothing matched, or something threw
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
