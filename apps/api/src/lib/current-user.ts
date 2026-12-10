import { db } from "./db.js";

// ⚠️ TEMPORARY until Day 8 (authentication).
// Every request acts as the seeded demo user.
let demoUserId: string | undefined;

export async function getCurrentUserId(): Promise<string> {
  if (demoUserId) return demoUserId;

  const user = await db.user.findUnique({
    where: { email: "demo@applypilot.dev" },
    select: { id: true },
  });
  if (!user) {
    throw new Error("Demo user not found. Run: pnpm db:seed");
  }

  demoUserId = user.id;
  return demoUserId;
}
