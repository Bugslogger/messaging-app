const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const morgan = require("morgan");
const requestId = require("./middleware/request-id.middleware");
const errorHandler = require("./middleware/error.middleware");
const { BODY_SIZE, RATE_LIMIT, RATE_LIMIT_TIME, CORS_ORIGINS } = require("./config/server.config");
const apiRoutes = require("./routes");
const openapi = require("../docs/api/openapi.json");

const createApp = (options = {}) => {
  const app = express();
  app.locals.dependencies = options.dependencies || require("./services/infrastructure");
  if (Object.prototype.hasOwnProperty.call(options, "authService")) {
    app.locals.authService = options.authService;
  } else {
    const config = require("./config/auth.config")();
    app.locals.authService = config ? require("./services/auth.service")({
      db: require("./models/db.connect"), config,
      delivery: require("./services/otp-delivery.service")(config),
    }) : null;
  }
  app.disable("x-powered-by");
  app.use(requestId);
  app.use(helmet());
  app.use(cors({ origin: CORS_ORIGINS, credentials: false }));
  app.use(morgan(":method :status :response-time ms", { skip: (req) => req.path === "/health" }));
  app.use("/api", rateLimit({ windowMs: RATE_LIMIT_TIME, limit: RATE_LIMIT, standardHeaders: true, legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: { code: "RATE_LIMITED", message: "Too many requests", requestId: req.requestId } }) }));
  app.use(express.json({ limit: BODY_SIZE, strict: true }));
  app.use(apiRoutes);
  app.use("/api/v1", require("./routes/device-auth.routes"));
  app.get("/openapi.json", (req, res) => res.json(openapi));
  app.use((req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found", requestId: req.requestId } }));
  app.use(errorHandler);
  return app;
};

module.exports = createApp();
module.exports.createApp = createApp;
