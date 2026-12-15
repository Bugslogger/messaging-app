require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

if (process.env.NODE_ENV === "production" && !process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required in production");
}

const ssl = process.env.NODE_ENV === "production" ? { require: true, rejectUnauthorized: true } : undefined;
const schema = process.env.DATABASE_SCHEMA || "public";
if (!/^[a-z_][a-z0-9_]{0,62}$/.test(schema) || schema.startsWith("pg_")) {
  throw new Error("DATABASE_SCHEMA must be a valid non-system PostgreSQL schema name");
}
const connectionOptions = `-c search_path=${schema},pg_catalog`;

module.exports = {
  url: process.env.DATABASE_URL || "postgresql://messaging:messaging-local-only@localhost:5432/messaging",
  options: {
    dialect: "postgres",
    logging: false,
    dialectOptions: { ssl, connectionTimeoutMillis: 5000, statement_timeout: 5000, options: connectionOptions },
    define: { schema },
    pool: { max: 10, min: 0, acquire: 5000, idle: 10000 },
  },
  ssl,
  schema,
  connectionOptions,
};
