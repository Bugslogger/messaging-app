const { connection, user } = require("../models/db.connect");
const { createClient } = require("redis");
const logger = require("../utils/logger/logger");
const { schema } = require("../config/db.config");

if (process.env.NODE_ENV === "production" && !process.env.REDIS_URL) {
  throw new Error("REDIS_URL is required in production");
}

const redis = createClient({
  url: process.env.REDIS_URL || "redis://127.0.0.1:6379",
  disableOfflineQueue: true,
  socket: { connectTimeout: 5000, reconnectStrategy: (retries) => Math.min(100 * 2 ** Math.min(retries, 5), 3000) },
});
redis.on("error", () => logger.warn("Redis connection error"));

const within = (operation, timeout = 5000) => {
  let timer;
  return Promise.race([
    Promise.resolve().then(operation),
    new Promise((resolve, reject) => { timer = setTimeout(() => reject(new Error("Dependency timeout")), timeout); }),
  ]).finally(() => clearTimeout(timer));
};

const verifyDatabase = async () => {
  await connection.authenticate();
  await user.findAll({ limit: 0 });
  const required = process.env.AUTH_ENABLED === "true" ? ["001_initial_schema.sql", "002_device_auth.sql"] : ["001_initial_schema.sql"];
  const [rows] = await connection.query(`SELECT filename FROM "${schema}".schema_migrations WHERE filename IN (:required)`, { replacements: { required } });
  if (rows.length !== required.length) throw new Error("Database migrations are required");
};

const start = async () => {
  await verifyDatabase();
  await within(() => redis.connect());
};

const check = async () => {
  const results = await Promise.allSettled([
    within(verifyDatabase),
    within(() => redis.isReady ? redis.ping() : Promise.reject(new Error("Redis not connected"))),
  ]);
  return { postgres: results[0].status === "fulfilled" ? "up" : "down", redis: results[1].status === "fulfilled" ? "up" : "down" };
};

const close = async () => {
  await Promise.allSettled([
    connection.close(),
    redis.isOpen ? redis.close() : Promise.resolve(),
  ]);
};

module.exports = { start, check, close };
