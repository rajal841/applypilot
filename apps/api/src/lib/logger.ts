import { pino } from "pino";
import { config } from "../config.js";

export const logger = pino({
  level: config.LOG_LEVEL,
  // Pretty, colourful logs in development; raw JSON everywhere else
  transport: config.NODE_ENV === "development" ? { target: "pino-pretty" } : undefined,
});
