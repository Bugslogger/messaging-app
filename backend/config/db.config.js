require("dotenv").config();

module.exports = {
  url: process.env.DATABASE_URL || "postgresql://messaging:messaging-local-only@localhost:5432/messaging",
  options: {
    dialect: "postgres",
    logging: false,
    dialectOptions: process.env.NODE_ENV === "production" ? { ssl: { require: true, rejectUnauthorized: true } } : {},
  },
};
