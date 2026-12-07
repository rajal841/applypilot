import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import { createApp } from "./app.js";

const app = createApp();

const server = app.listen(config.PORT, () => {
  logger.info(`API listening on http://localhost:${config.PORT} (${config.NODE_ENV})`);
});

// ---- Graceful shutdown ----
function shutdown(signal: string) {
  logger.info({ signal }, "Shutdown signal received: finishing in-flight requests");

  server.close((err) => {
    if (err) {
      logger.error({ err }, "Error while closing the server");
      process.exit(1);
    }
    // Day 5: close the database connection here
    logger.info("All requests finished. Bye!");
    process.exit(0);
  });

  // Safety net: if something hangs, force-exit after 10 seconds
  setTimeout(() => {
    logger.error("Shutdown took too long, forcing exit");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM")); // sent by hosting platforms on deploy
process.on("SIGINT", () => shutdown("SIGINT")); // sent by Ctrl+C in your terminal

// ---- Last line of defence ----
process.on("unhandledRejection", (reason) => {
  logger.fatal({ reason }, "Unhandled promise rejection");
  process.exit(1);
});
