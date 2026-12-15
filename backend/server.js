require("./process.events/uncaughtException");
require("./process.events/unhandledRejection");

const http = require("http");
const app = require("./app");
const { PORT, HOST } = require("./config/server.config");
const logger = require("./utils/logger/logger");
const dependencies = require("./services/infrastructure");

const server = http.createServer(app);
const io = require("./websocket/create-server")(server);
let stopping = false;
let authCleanup;
const shutdown = async (signal, exitCode = 0) => {
  if (stopping) return;
  stopping = true;
  clearInterval(authCleanup);
  logger.info("Shutdown requested", { signal });
  const deadline = setTimeout(() => process.exit(1), 10000);
  try {
    await new Promise((resolve) => io.close(resolve));
    await dependencies.close();
    clearTimeout(deadline);
    process.exit(exitCode);
  } catch {
    process.exit(1);
  }
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

server.on("error", () => shutdown("server_error", 1));
dependencies.start().then(() => {
  if (app.locals.authService) {
    const cleanup = () => app.locals.authService.cleanup().catch(() => logger.warn("Auth maintenance failed"));
    cleanup();
    authCleanup = setInterval(cleanup, 60000);
    authCleanup.unref();
  }
  if (!stopping) server.listen(PORT, HOST, () => logger.info("Server listening", { port: PORT, host: HOST }));
}).catch(() => {
  logger.error("Required dependencies unavailable; server was not started");
  shutdown("startup_failed", 1);
});
module.exports = server;
