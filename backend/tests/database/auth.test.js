const request = require("supertest");
const { generateKeyPairSync, randomBytes, randomInt, randomUUID } = require("node:crypto");
const jwt = require("jsonwebtoken");
const db = require("../../models/db.connect");
const { schema } = require("../../config/db.config");
const { run } = require("../../script/migrate");
const createAuth = require("../../services/auth.service");
const { createApp } = require("../../app");

let app;
let config;
let baseConfig;
let created = false;
const codes = new Map();
const phone = () => "+1555" + String(randomInt(1000000, 10000000));
const registration = () => ({ publicIdentityKey: randomBytes(33).toString("base64"), label: "Integration device" });
const bearer = (token) => `Bearer ${token}`;
const api = (path) => `/api/v1${path}`;
const delivery = {
  send: async ({ challengeId, code }) => { codes.set(challengeId, code); },
  remove: async (id) => { codes.delete(id); },
  purgeExpired: async () => {},
};

const challenge = async (phoneE164 = phone()) => {
  const result = await request(app).post(api("/auth/otp/request")).send({ phoneE164 });
  expect(result.status).toBe(202);
  expect(result.body.data.code === undefined).toBe(true);
  return { phoneE164, challengeId: result.body.data.challengeId, code: codes.get(result.body.data.challengeId), device: registration() };
};
const login = async (phoneE164) => {
  if (phoneE164) await db.otpChallenge.update({ created_at: new Date(Date.now() - 61000) }, { where: { phone_e164: phoneE164 } });
  const input = await challenge(phoneE164);
  const result = await request(app).post(api("/auth/otp/verify")).send(input);
  expect(result.status).toBe(200);
  return { ...result.body.data, phoneE164: input.phoneE164 };
};
const me = (token) => request(app).get(api("/users/me")).set("Authorization", bearer(token));
const refresh = (token) => request(app).post(api("/auth/refresh")).send({ refreshToken: token });

beforeAll(async () => {
  if (process.env.ALLOW_DATABASE_TESTS !== "1" || !/^p1_auth_test_[0-9a-f]{16}$/.test(schema)) throw new Error("Dedicated generated auth test namespace required");
  const [existing] = await db.connection.query("SELECT 1 FROM pg_namespace WHERE nspname=:schema", { replacements: { schema } });
  if (existing.length) throw new Error("Test schema already exists; refusing to adopt it");
  await Promise.all([run(), run()]);
  created = true;
  const keys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  baseConfig = {
    ...keys, otpPepper: randomBytes(32).toString("hex"), issuer: "messaging-platform", audience: "messaging-mobile",
    accessSeconds: 300, refreshSeconds: 2592000, otpSeconds: 300, resendSeconds: 60,
    maxAttempts: 5, phoneHourlyLimit: 5, ipHourlyLimit: 1000,
  };
});

beforeEach(() => {
  config = { ...baseConfig };
  app = createApp({ authService: createAuth({ db, config, delivery }), dependencies: { check: async () => ({ postgres: "up", redis: "up" }) } });
});

afterAll(async () => {
  codes.clear();
  if (created && /^p1_auth_test_[0-9a-f]{16}$/.test(schema)) await db.connection.query(`DROP SCHEMA "${schema}" CASCADE`);
  await db.connection.close();
});

test("phone verification issues durable device sessions and never exposes OTP in responses/database", async () => {
  const input = await challenge();
  const record = await db.otpChallenge.findByPk(input.challengeId);
  expect(record.protected_verifier === input.code).toBe(false);
  expect(record.protected_verifier.length).toBe(64);
  const result = await request(app).post(api("/auth/otp/verify")).send(input);
  expect(result.status).toBe(200);
  expect(result.headers["cache-control"]).toBe("no-store");
  const access = result.body.data.accessToken;
  expect((await me(access)).status).toBe(200);
  const id = jwt.decode(access).sid;
  const session = await db.session.findByPk(id);
  expect(session.refresh_hash === result.body.data.refreshToken).toBe(false);
  expect((await request(app).post(api("/auth/otp/verify")).send(input)).status).toBe(401);
});

test("incorrect attempts survive error responses and exhaust the challenge", async () => {
  const input = await challenge();
  const wrong = input.code === "000000" ? "000001" : "000000";
  for (let i = 0; i < 5; i++) expect((await request(app).post(api("/auth/otp/verify")).send({ ...input, code: wrong })).status).toBe(401);
  expect((await db.otpChallenge.findByPk(input.challengeId)).attempts).toBe(5);
  expect((await request(app).post(api("/auth/otp/verify")).send(input)).status).toBe(401);
});

test("expired and mismatched challenges fail without revealing account existence", async () => {
  const input = await challenge();
  await db.otpChallenge.update({ expires_at: new Date(Date.now() - 1000) }, { where: { id: input.challengeId } });
  expect((await request(app).post(api("/auth/otp/verify")).send(input)).status).toBe(401);
  const missing = await request(app).post(api("/auth/otp/verify")).send({ ...input, challengeId: randomUUID() });
  expect(missing.status).toBe(401);
  expect(missing.body.error.code).toBe("AUTH_INVALID");
});

test("resend cooldown and one active challenge are enforced durably", async () => {
  const first = await challenge();
  expect((await request(app).post(api("/auth/otp/request")).send({ phoneE164: first.phoneE164 })).status).toBe(429);
  await db.otpChallenge.update({ created_at: new Date(Date.now() - 61000) }, { where: { id: first.challengeId } });
  const second = await challenge(first.phoneE164);
  expect((await request(app).post(api("/auth/otp/verify")).send(first)).status).toBe(401);
  expect((await request(app).post(api("/auth/otp/verify")).send(second)).status).toBe(200);
});

test("concurrent OTP verification creates only one logical login", async () => {
  const input = await challenge();
  const results = await Promise.all([request(app).post(api("/auth/otp/verify")).send(input), request(app).post(api("/auth/otp/verify")).send(input)]);
  expect(results.map(result => result.status).sort()).toEqual([200, 401]);
  const account = await db.user.findOne({ where: { phone_e164: input.phoneE164 } });
  expect(await db.device.count({ where: { user_id: account.id } })).toBe(1);
});

test("failed delivery cannot be exchanged for a session", async () => {
  const unavailable = { ...delivery, send: async () => { throw new Error("Provider unavailable"); } };
  app = createApp({ authService: createAuth({ db, config, delivery: unavailable }) });
  const value = phone();
  const result = await request(app).post(api("/auth/otp/request")).send({ phoneE164: value });
  expect(result.status).toBe(503);
  expect(result.body.error.code).toBe("OTP_UNAVAILABLE");
  const stored = await db.otpChallenge.findOne({ where: { phone_e164: value } });
  expect(Boolean(stored.consumed_at)).toBe(true);
  expect(stored.delivered_at).toBeNull();
});

test("refresh rotation invalidates the old access token and reused refresh token revokes its family", async () => {
  const owner = await login();
  const next = await refresh(owner.refreshToken);
  expect(next.status).toBe(200);
  expect((await me(owner.accessToken)).status).toBe(401);
  expect((await me(next.body.data.accessToken)).status).toBe(200);
  expect((await refresh(owner.refreshToken)).status).toBe(401);
  expect((await me(next.body.data.accessToken)).status).toBe(401);
  expect((await refresh(next.body.data.refreshToken)).status).toBe(401);
});

test("concurrent refresh retries trigger reuse protection without two surviving sessions", async () => {
  const owner = await login();
  const results = await Promise.all([refresh(owner.refreshToken), refresh(owner.refreshToken)]);
  expect(results.map(result => result.status).sort()).toEqual([200, 401]);
  const winner = results.find(result => result.status === 200);
  expect((await me(winner.body.data.accessToken)).status).toBe(401);
});

test("a guessed refresh secret does not revoke the real token family", async () => {
  const owner = await login();
  const forged = owner.refreshToken.split(".")[0] + "." + randomBytes(32).toString("base64url");
  expect((await refresh(forged)).status).toBe(401);
  expect((await refresh(owner.refreshToken)).status).toBe(200);
});

test("JWT algorithm substitution and wrong issuer are rejected", async () => {
  const owner = await login();
  const claims = jwt.decode(owner.accessToken);
  const signed = jwt.sign({ sid: claims.sid, did: claims.did }, config.privateKey, { algorithm: "RS256", subject: claims.sub, issuer: "different", audience: config.audience, expiresIn: 60 });
  const symmetric = jwt.sign({ sid: claims.sid, did: claims.did, sub: claims.sub }, randomBytes(32), { algorithm: "HS256" });
  expect((await me(signed)).status).toBe(401);
  expect((await me(symmetric)).status).toBe(401);
});

test("profile validation rejects unknown fields and incorrect privacy types", async () => {
  const owner = await login();
  const patch = data => request(app).patch(api("/users/me")).set("Authorization", bearer(owner.accessToken)).send(data);
  expect((await patch({ role: "admin" })).status).toBe(400);
  expect((await patch({ privacySettings: { readReceipts: "false" } })).status).toBe(400);
  const result = await patch({ displayName: "Local tester", privacySettings: { readReceipts: false, lastSeen: "contacts" } });
  expect(result.status).toBe(200);
  expect(result.body.data.displayName).toBe("Local tester");
  expect((await me(owner.accessToken)).body.data.privacySettings.readReceipts).toBe(false);
});

test("cross-account device revocation is denied and owner revocation invalidates access and refresh", async () => {
  const owner = await login();
  const stranger = await login();
  const revoke = (token, id) => request(app).delete(api(`/devices/${id}`)).set("Authorization", bearer(token));
  expect((await revoke(stranger.accessToken, owner.deviceId)).status).toBe(404);
  expect((await me(owner.accessToken)).status).toBe(200);
  expect((await revoke(owner.accessToken, owner.deviceId)).status).toBe(200);
  expect((await me(owner.accessToken)).status).toBe(401);
  expect((await refresh(owner.refreshToken)).status).toBe(401);
  expect((await me(stranger.accessToken)).status).toBe(200);
});

test("logout revokes only the current device session family", async () => {
  const first = await login();
  const second = await login(first.phoneE164);
  const result = await request(app).post(api("/auth/logout")).set("Authorization", bearer(first.accessToken)).send({});
  expect(result.status).toBe(200);
  expect((await me(first.accessToken)).status).toBe(401);
  expect((await refresh(first.refreshToken)).status).toBe(401);
  expect((await me(second.accessToken)).status).toBe(200);
});

test("account deletion clears the profile and revokes every owned device/session", async () => {
  const first = await login();
  const second = await login(first.phoneE164);
  const result = await request(app).delete(api("/users/me")).set("Authorization", bearer(first.accessToken));
  expect(result.status).toBe(200);
  expect((await me(first.accessToken)).status).toBe(401);
  expect((await me(second.accessToken)).status).toBe(401);
  expect((await refresh(second.refreshToken)).status).toBe(401);
  const account = await db.user.findByPk(first.user.id);
  expect(Boolean(account.deleted_at)).toBe(true);
  expect(account.display_name).toBeNull();
  expect(await db.device.count({ where: { user_id: account.id, status: "active" } })).toBe(0);
});

test("durable sessions survive recreating the HTTP/service instance", async () => {
  const owner = await login();
  const recreated = createApp({ authService: createAuth({ db, config, delivery }) });
  expect((await request(recreated).get(api("/users/me")).set("Authorization", bearer(owner.accessToken))).status).toBe(200);
});

test("phone and IP request quotas serialize across separate service instances", async () => {
  const limited = { ...config, resendSeconds: 0, phoneHourlyLimit: 2, ipHourlyLimit: 2 };
  const serviceA = createAuth({ db, config: limited, delivery });
  const serviceB = createAuth({ db, config: limited, delivery });
  const ip = randomUUID();
  const value = phone();
  const results = await Promise.allSettled([serviceA.requestOtp({ phoneE164: value }, ip), serviceB.requestOtp({ phoneE164: value }, ip), serviceA.requestOtp({ phoneE164: value }, ip)]);
  expect(results.filter(result => result.status === "fulfilled").length).toBe(2);
  const rejected = results.find(result => result.status === "rejected");
  expect(rejected.reason.code).toBe("OTP_RATE_LIMITED");
  await expect(serviceB.requestOtp({ phoneE164: phone() }, ip)).rejects.toMatchObject({ code: "OTP_RATE_LIMITED" });
});

test("expired access and refresh sessions cannot regain access", async () => {
  const owner = await login();
  const claims = jwt.decode(owner.accessToken);
  const expired = jwt.sign({ sid: claims.sid, did: claims.did }, config.privateKey, { algorithm: "RS256", subject: claims.sub, issuer: config.issuer, audience: config.audience, expiresIn: -30 });
  expect((await me(expired)).status).toBe(401);
  await db.session.update({ expires_at: new Date(Date.now() - 1000) }, { where: { id: claims.sid } });
  expect((await me(owner.accessToken)).status).toBe(401);
  expect((await refresh(owner.refreshToken)).status).toBe(401);
});

test("account deletion and simultaneous OTP verification cannot leave an active device", async () => {
  const owner = await login();
  await db.otpChallenge.update({ created_at: new Date(Date.now() - 61000) }, { where: { phone_e164: owner.phoneE164 } });
  const input = await challenge(owner.phoneE164);
  const [deleted, verified] = await Promise.all([
    request(app).delete(api("/users/me")).set("Authorization", bearer(owner.accessToken)),
    request(app).post(api("/auth/otp/verify")).send(input),
  ]);
  expect(deleted.status).toBe(200);
  expect([200, 401].includes(verified.status)).toBe(true);
  expect(await db.device.count({ where: { user_id: owner.user.id, status: "active" } })).toBe(0);
  if (verified.status === 200) expect((await me(verified.body.data.accessToken)).status).toBe(401);
});

test("OTP maintenance removes old verifiers while retaining current request history", async () => {
  const old = await challenge();
  const current = await challenge();
  await db.otpChallenge.update({ expires_at: new Date(Date.now() - 172800000) }, { where: { id: old.challengeId } });
  await app.locals.authService.cleanup();
  expect(await db.otpChallenge.count({ where: { id: old.challengeId } })).toBe(0);
  expect(await db.otpChallenge.count({ where: { id: current.challengeId } })).toBe(1);
});

test("device listing is owner-scoped and bounded with active devices first", async () => {
  const owner = await login();
  const stranger = await login();
  await db.device.bulkCreate(Array.from({ length: 101 }, () => ({ user_id: owner.user.id, public_identity_key: registration().publicIdentityKey, status: "revoked" })));
  const result = await request(app).get(api("/devices")).set("Authorization", bearer(owner.accessToken));
  expect(result.status).toBe(200);
  expect(result.body.data.devices.length).toBe(100);
  expect(result.body.data.hasMore).toBe(true);
  expect(result.body.data.devices[0].id).toBe(owner.deviceId);
  expect(result.body.data.devices.some(item => item.id === stranger.deviceId)).toBe(false);
});
