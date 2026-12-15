const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.join(__dirname, "..");
fs.mkdirSync(path.join(root, "build"), { recursive: true });
const cli = require.resolve("react-native/cli.js");
const result = spawnSync(process.execPath, [cli, "bundle", "--platform", "android", "--dev", "false", "--entry-file", "index.js", "--bundle-output", "build/index.android.bundle", "--assets-dest", "build", "--max-workers", "2"], { cwd: root, stdio: "inherit" });
process.exitCode = result.status || (result.error ? 1 : 0);
