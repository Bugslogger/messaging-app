const logger = require("../utils/logger/logger");
process.on("uncaughtException", (error) => {
  logger.error({ error: error.message, stack: error.stack }, "uncaught exception");
  process.exit(1);
});
