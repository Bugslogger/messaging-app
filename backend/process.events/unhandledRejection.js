const logger = require("../utils/logger/logger");
process.on("unhandledRejection", (error) => {
  logger.error({ error: error instanceof Error ? error.message : String(error) }, "unhandled rejection");
  process.exit(1);
});
