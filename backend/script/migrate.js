require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Client } = require("pg");
const { url } = require("../config/db.config");

const migrationDirectory = path.join(__dirname, "..", "migrations");
const run = async () => {
  const client = new Client({ connectionString: url, connectionTimeoutMillis: 5000 });
  await client.connect();
  try {
    await client.query("CREATE TABLE IF NOT EXISTS schema_migrations (filename text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
    const files = fs.readdirSync(migrationDirectory).filter((file) => file.endsWith(".sql")).sort();
    for (const filename of files) {
      const found = await client.query("SELECT 1 FROM schema_migrations WHERE filename = $1", [filename]);
      if (found.rowCount) continue;
      await client.query("BEGIN");
      try {
        await client.query(fs.readFileSync(path.join(migrationDirectory, filename), "utf8"));
        await client.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [filename]);
        await client.query("COMMIT");
        console.log(`Applied ${filename}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    await client.end();
  }
};
run().catch((error) => { console.error(error.message); process.exitCode = 1; });
