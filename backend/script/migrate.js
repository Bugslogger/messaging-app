const fs = require("fs");
const path = require("path");
const { Client } = require("pg");
const { url, ssl, schema, connectionOptions } = require("../config/db.config");

const migrationDirectory = path.join(__dirname, "..", "migrations");
const run = async () => {
  const client = new Client({ connectionString: url, ssl, options: connectionOptions, connectionTimeoutMillis: 5000, statement_timeout: 30000 });
  try {
    await client.connect();
    // Serialize deploys, including creation of the migration ledger.
    await client.query("SELECT pg_advisory_lock(78193024)");
    const tables = await client.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = $1", [schema]);
    if (tables.rowCount && !tables.rows.some((row) => row.tablename === "schema_migrations")) {
      throw new Error("Existing unmanaged tables require a separate DATABASE_SCHEMA");
    }
    await client.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
    await client.query(`SET search_path TO "${schema}", pg_catalog`);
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
if (require.main === module) {
  run().catch(() => { console.error("Migration failed; inspect database connectivity, permissions and schema."); process.exitCode = 1; });
}

module.exports = { run };
