const logger = require("../utils/logger/logger");
process.on("uncaughtException", () => {
  logger.error("Uncaught exception; process exiting");
  process.exit(1);
});
