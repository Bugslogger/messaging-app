const { spawnSync } = require("node:child_process");
const { randomBytes } = require("node:crypto");
const path = require("node:path");

if (!process.env.TEST_DATABASE_URL || process.env.ALLOW_DATABASE_TESTS !== "1") {
  console.error("Set TEST_DATABASE_URL to a dedicated test database and ALLOW_DATABASE_TESTS=1. The normal application database is never a fallback.");
  process.exitCode = 1;
} else {
  const result = spawnSync(process.execPath, [require.resolve("jest/bin/jest"), "--config", "jest.auth.config.js", "--runInBand"], {
    cwd: path.join(__dirname, ".."), stdio: "inherit",
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL, DATABASE_SCHEMA: `p1_auth_test_${randomBytes(8).toString("hex")}`, AUTH_ENABLED: "false" },
  });
  process.exitCode = result.status || (result.error ? 1 : 0);
}
