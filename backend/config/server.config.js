require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const integer = (name, fallback) => {
  const value = Number(process.env[name] || fallback);
  if (!Number.isInteger(value) || value <= 0) throw new Error(`${name} must be a positive integer`);
  return value;
};

module.exports = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: integer("PORT", 4000),
  HOST: process.env.HOST || "127.0.0.1",
  BODY_SIZE: process.env.BODY_SIZE || "256kb",
  RATE_LIMIT: integer("RATE_LIMIT", 120),
  RATE_LIMIT_TIME: integer("RATE_LIMIT_TIME", 60 * 1000),
  CORS_ORIGINS: (process.env.CORS_ORIGINS || "http://localhost:3000").split(",").map((origin) => origin.trim()).filter(Boolean),
};
