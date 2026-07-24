import app from "./app";
import { logger } from "./lib/logger";
import { seedDatabase } from "./lib/seed";

const port = parseInt(process.env.PORT ?? "8080", 10);

// Seed the database then start
seedDatabase()
  .then(() => {
    app.listen(port, "0.0.0.0", () => {
      logger.info({ port }, "API server listening");
    });
  })
  .catch((err) => {
    logger.error(err, "Failed to seed database");
    process.exit(1);
  });
