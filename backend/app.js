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

const app = express();
app.disable("x-powered-by");
app.use(requestId);
app.use(helmet());
app.use(cors({ origin: CORS_ORIGINS, credentials: false }));
app.use(morgan(":method :status :response-time ms", { skip: (req) => req.path === "/health" }));
app.use(express.json({ limit: BODY_SIZE, strict: true }));
app.use("/api", rateLimit({ windowMs: RATE_LIMIT_TIME, limit: RATE_LIMIT, standardHeaders: true, legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ error: { code: "RATE_LIMITED", message: "Too many requests", requestId: req.requestId } }) }));
app.use(apiRoutes);
app.get("/openapi.json", (req, res) => res.json(openapi));
app.use((req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found", requestId: req.requestId } }));
app.use(errorHandler);

module.exports = app;
