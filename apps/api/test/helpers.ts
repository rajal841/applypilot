import { db } from "../src/lib/db.js";

export const DEMO_EMAIL = "demo@applypilot.dev";

// Empty everything: TRUNCATE ... CASCADE also empties every table that points to users
export async function resetDatabase() {
  await db.$executeRaw`TRUNCATE TABLE "users" CASCADE`;
}

// Empty jobs (and their applications), and remove every user except the demo user
export async function resetJobs() {
  await db.$executeRaw`TRUNCATE TABLE "jobs" CASCADE`;
  await db.user.deleteMany({ where: { email: { not: DEMO_EMAIL } } });
}

export function createUser(email: string) {
  return db.user.create({ data: { email, passwordHash: "test-only", name: "Test User" } });
}