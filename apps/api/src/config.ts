import { existsSync } from "node:fs";
import { z } from "zod";

// Tests use .env.test; everything else uses .env
const envFileName = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
const envFile = new URL(`../../../${envFileName}`, import.meta.url);
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

// 1. In development, load the root .env file (if it exists).
//    In production there's no file: the hosting platform sets real env vars.
// const envFile = new URL("../../../.env", import.meta.url);
// if (existsSync(envFile)) {
//   process.loadEnvFile(envFile);
// }

// 2. Describe EVERY setting the app needs, and what's valid
const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace","silent"]).default("info"),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
});

// 3. Validate. If anything is wrong, explain it and STOP.
const result = EnvSchema.safeParse(process.env);

if (!result.success) {
  console.error("❌ Invalid environment configuration:\n" + z.prettifyError(result.error));
  process.exit(1);
}

// 4. Export typed, validated settings
export const config = result.data;
export type Config = typeof config;
