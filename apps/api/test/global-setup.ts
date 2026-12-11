import { execSync } from "node:child_process";

export default function setup() {
  // Load the test settings (DATABASE_URL → applypilot_test)
  process.loadEnvFile(new URL("../../../.env.test", import.meta.url));

  // Apply all migrations to the test database
  execSync("pnpm --filter @applypilot/db exec prisma migrate deploy", {
    stdio: "inherit",
    env: process.env,
  });
}