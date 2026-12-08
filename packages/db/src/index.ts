import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";

// A factory: the CALLER decides which database to connect to.
// The package never reads process.env itself.
export function createPrismaClient(databaseUrl: string) {
  const adapter = new PrismaPg({ connectionString: databaseUrl });
  return new PrismaClient({ adapter });
}

export type Db = ReturnType<typeof createPrismaClient>;

// Re-export the generated types (Job, Application, enums...) for other packages
export * from "./generated/prisma/client.js";
