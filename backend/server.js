require("dotenv").config();
require("./process.events/uncaughtException");
require("./process.events/unhandledRejection");

const http = require("http");
const app = require("./app");
const { PORT } = require("./config/server.config");
const logger = require("./utils/logger/logger");

const server = http.createServer(app);
const shutdown = (signal) => {
  logger.info({ signal }, "shutdown requested");
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

server.listen(PORT, () => logger.info({ port: PORT }, "server listening"));
module.exports = server;
