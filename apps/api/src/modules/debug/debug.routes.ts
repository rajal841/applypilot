import { Router } from "express";
import { AppError } from "../../lib/app-error.js";
import { db } from "../../lib/db.js";

export const debugRouter = Router();

debugRouter.get("/debug/not-found", () => {
  throw AppError.notFound("Job");
});

debugRouter.get("/debug/crash", () => {
  throw new Error("Database password is hunter2"); // pretend this is a real bug
});

debugRouter.get("/debug/async-crash", async () => {
  await new Promise((resolve) => setTimeout(resolve, 100));
  throw new Error("Failed after waiting");
});

// ← NEW (at the bottom)
debugRouter.get("/debug/db", async (_req, res) => {
  const [users, jobs, applications] = await Promise.all([
    db.user.count(),
    db.job.count(),
    db.application.count(),
  ]);
  res.json({ users, jobs, applications });
});
