import { createPrismaClient } from "@applypilot/db";
import { config } from "../config.js";

export const db = createPrismaClient(config.DATABASE_URL);
