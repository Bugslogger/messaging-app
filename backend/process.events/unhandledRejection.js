const logger = require("../utils/logger/logger");
process.on("unhandledRejection", () => {
  logger.error("Unhandled rejection; process exiting");
  process.exit(1);
});
