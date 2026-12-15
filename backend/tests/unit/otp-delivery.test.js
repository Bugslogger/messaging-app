const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { randomInt, randomUUID } = require("node:crypto");
const createDelivery = require("../../services/otp-delivery.service");

let directory;
let previousEnvironment;
const files = [];

beforeEach(async () => {
  previousEnvironment = process.env.NODE_ENV;
  process.env.NODE_ENV = "development";
  directory = await fs.mkdtemp(path.join(os.tmpdir(), "messaging-otp-test-"));
});
afterEach(async () => {
  process.env.NODE_ENV = previousEnvironment;
  for (const filename of files.splice(0)) await fs.rm(filename, { force: true });
  await fs.rmdir(directory); // Non-recursive: never remove an unexpected directory tree.
});

test("development delivery requires the actual random code and removes consumed/expired files", async () => {
  const delivery = createDelivery({ provider: "development", developmentDirectory: directory });
  const id = randomUUID();
  const code = String(randomInt(0, 1000000)).padStart(6, "0");
  const filename = path.join(directory, `${id}.json`);
  files.push(filename);
  await delivery.send({ challengeId: id, code, expiresAt: new Date(Date.now() + 300000) });
  const stored = JSON.parse(await fs.readFile(filename, "utf8"));
  expect(stored.code === code).toBe(true);
  expect(stored.phoneE164 === undefined).toBe(true);
  await delivery.remove(id);
  await expect(fs.stat(filename)).rejects.toMatchObject({ code: "ENOENT" });
  await delivery.send({ challengeId: id, code, expiresAt: new Date(Date.now() - 1000) });
  await delivery.purgeExpired();
  await expect(fs.stat(filename)).rejects.toMatchObject({ code: "ENOENT" });
});

test("development OTP delivery refuses production", async () => {
  process.env.NODE_ENV = "production";
  const delivery = createDelivery({ provider: "development", developmentDirectory: directory });
  await expect(delivery.send({ challengeId: randomUUID(), code: String(randomInt(100000, 1000000)), expiresAt: new Date() })).rejects.toThrow("Development delivery is disabled");
  expect((await fs.readdir(directory)).length).toBe(0);
});
