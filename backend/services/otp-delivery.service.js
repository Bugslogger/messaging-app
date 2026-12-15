const fs = require("node:fs/promises");
const path = require("node:path");

module.exports = (config) => ({
  async send({ challengeId, phoneE164, code, expiresAt }) {
    if (config.provider === "development") {
      if (process.env.NODE_ENV !== "development") throw new Error("Development delivery is disabled");
      await fs.mkdir(config.developmentDirectory, { recursive: true, mode: 0o700 });
      // Private, ignored, short-lived delivery material. Never return it via HTTP or logs.
      await fs.writeFile(path.join(config.developmentDirectory, `${challengeId}.json`), JSON.stringify({ code, expiresAt }), { mode: 0o600, flag: "wx" });
      return;
    }
    const response = await fetch(config.webhookUrl, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(5000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.webhookKey}` },
      body: JSON.stringify({ challengeId, phoneE164, code, expiresAt }),
    });
    if (!response.ok) throw new Error("OTP provider failed");
  },
  async remove(challengeId) {
    if (config.provider === "development") await fs.rm(path.join(config.developmentDirectory, `${challengeId}.json`), { force: true });
  },
  async purgeExpired() {
    if (config.provider !== "development") return;
    await fs.mkdir(config.developmentDirectory, { recursive: true, mode: 0o700 });
    for (const entry of await fs.readdir(config.developmentDirectory)) {
      if (!/^[0-9a-f-]{36}\.json$/.test(entry)) continue;
      const filename = path.join(config.developmentDirectory, entry);
      const data = JSON.parse(await fs.readFile(filename, "utf8"));
      if (new Date(data.expiresAt) <= new Date()) await fs.rm(filename, { force: true });
    }
  },
});
