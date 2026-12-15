const { spawnSync } = require("node:child_process");
const path = require("node:path");

test.each(["pg_catalog", "pg_temp", "messaging,public", "messaging;DROP SCHEMA public", "schema-name"])("invalid or system schema %s is rejected before database access", (schema) => {
  const result = spawnSync(process.execPath, ["-e", "require('./config/db.config')"], {
    cwd: path.join(__dirname, "..", ".."),
    env: { ...process.env, DATABASE_SCHEMA: schema },
    encoding: "utf8",
  });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("DATABASE_SCHEMA must be a valid non-system PostgreSQL schema name");
});
