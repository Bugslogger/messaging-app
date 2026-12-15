const { randomInt, randomBytes, randomUUID, createHash, createHmac, timingSafeEqual } = require("node:crypto");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const ApiError = require("../utils/helpers/api-error");

const denied = () => new ApiError(401, "AUTH_INVALID", "Authentication failed");
const failure = (error) => ({ error });
const unwrap = (result) => { if (result.error) throw result.error; return result; };
const hash = (value) => createHash("sha256").update(value).digest("hex");
const equalHash = (left, right) => {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
};
const profile = (account) => ({ id: account.id, phoneE164: account.phone_e164, displayName: account.display_name, avatarRef: account.avatar_ref, privacySettings: account.privacy_settings });

module.exports = ({ db, config, delivery }) => {
  const { connection, user: User, device: Device, session: Session, otpChallenge: Challenge } = db;
  const repository = require("../models/auth.repository")(connection);
  const mac = (...values) => createHmac("sha256", Buffer.from(config.otpPepper, "hex")).update(values.join("\0")).digest("hex");
  const sign = (session, device) => jwt.sign({ sid: session.id, did: device.id }, config.privateKey, {
    algorithm: "RS256", subject: device.user_id, issuer: config.issuer,
    audience: config.audience, expiresIn: config.accessSeconds, jwtid: randomUUID(),
  });
  const createSession = async (device, transaction, family = randomUUID(), expiresAt = new Date(Date.now() + config.refreshSeconds * 1000)) => {
    const id = randomUUID();
    const refreshToken = `${id}.${randomBytes(32).toString("base64url")}`;
    const session = await Session.create({ id, device_id: device.id, refresh_hash: hash(refreshToken), token_family: family, expires_at: expiresAt }, { transaction });
    return { session, tokens: { accessToken: sign(session, device), refreshToken, tokenType: "Bearer", expiresIn: config.accessSeconds, refreshExpiresAt: expiresAt } };
  };
  const active = (session) => session && !session.revoked_at && !session.rotated_at && session.expires_at > new Date();
  const withAccount = async (actor, action) => unwrap(await connection.transaction(async (transaction) => {
    const identified = await User.findByPk(actor.userId, { transaction });
    if (!identified || identified.deleted_at) return failure(denied());
    // Match OTP verification's phone -> account lock order during deletion.
    await repository.lockSubject(transaction, identified.phone_e164);
    const account = await User.findByPk(actor.userId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!account || account.deleted_at) return failure(denied());
    const session = await Session.findByPk(actor.sessionId, { transaction });
    const device = await Device.findByPk(actor.deviceId, { transaction });
    if (!active(session) || session.device_id !== actor.deviceId || !device || device.user_id !== account.id || device.status !== "active") return failure(denied());
    return action({ account, device, session, transaction });
  }));

  return {
    async cleanup() {
      await Challenge.destroy({ where: { expires_at: { [Op.lt]: new Date(Date.now() - 86400000) } } });
      await delivery.purgeExpired();
    },
    async requestOtp({ phoneE164 }, ip) {
      const id = randomUUID();
      const code = String(randomInt(0, 1000000)).padStart(6, "0");
      const now = new Date();
      const expiresAt = new Date(now.getTime() + config.otpSeconds * 1000);
      const ipHash = mac("ip", ip);
      await delivery.purgeExpired();
      await connection.transaction(async (transaction) => {
        await repository.lockSubject(transaction, ipHash);
        await repository.lockSubject(transaction, phoneE164);
        const since = new Date(now.getTime() - 3600000);
        const [phoneCount, ipCount, latest] = await Promise.all([
          Challenge.count({ where: { phone_e164: phoneE164, created_at: { [Op.gt]: since } }, transaction }),
          Challenge.count({ where: { request_ip_hash: ipHash, created_at: { [Op.gt]: since } }, transaction }),
          Challenge.findOne({ where: { phone_e164: phoneE164 }, order: [["created_at", "DESC"]], transaction }),
        ]);
        if (phoneCount >= config.phoneHourlyLimit || ipCount >= config.ipHourlyLimit || (latest && now - latest.created_at < config.resendSeconds * 1000)) {
          throw new ApiError(429, "OTP_RATE_LIMITED", "Please wait before requesting another code");
        }
        await Challenge.update({ consumed_at: now }, { where: { phone_e164: phoneE164, consumed_at: null }, transaction });
        await Challenge.create({ id, phone_e164: phoneE164, protected_verifier: mac("otp", id, phoneE164, code), request_ip_hash: ipHash, expires_at: expiresAt, created_at: now }, { transaction });
      });
      try {
        await delivery.send({ challengeId: id, phoneE164, code, expiresAt });
        await Challenge.update({ delivered_at: new Date() }, { where: { id } });
      } catch {
        await Challenge.update({ consumed_at: new Date() }, { where: { id } });
        await delivery.remove(id).catch(() => {});
        throw new ApiError(503, "OTP_UNAVAILABLE", "Code delivery is temporarily unavailable");
      }
      return { challengeId: id, expiresIn: config.otpSeconds, retryAfter: config.resendSeconds };
    },

    async verifyOtp({ phoneE164, challengeId, code, device: registration }) {
      const result = await connection.transaction(async (transaction) => {
        await repository.lockSubject(transaction, phoneE164);
        const challenge = await Challenge.findByPk(challengeId, { transaction, lock: transaction.LOCK.UPDATE });
        if (!challenge || challenge.phone_e164 !== phoneE164 || !challenge.delivered_at || challenge.consumed_at || challenge.expires_at <= new Date() || challenge.attempts >= config.maxAttempts) return failure(denied());
        challenge.attempts += 1;
        if (!equalHash(challenge.protected_verifier, mac("otp", challengeId, phoneE164, code))) {
          if (challenge.attempts >= config.maxAttempts) challenge.consumed_at = new Date();
          await challenge.save({ transaction });
          return failure(denied()); // Commit attempt counters before returning an error.
        }
        challenge.consumed_at = new Date();
        await challenge.save({ transaction });
        let account = await User.findOne({ where: { phone_e164: phoneE164 }, transaction, lock: transaction.LOCK.UPDATE });
        if (account?.deleted_at) return failure(denied());
        if (!account) account = await User.create({ phone_e164: phoneE164 }, { transaction });
        if (await Device.count({ where: { user_id: account.id, status: "active" }, transaction }) >= 10) return failure(new ApiError(409, "DEVICE_LIMIT", "Revoke an existing device before adding another"));
        const device = await Device.create({ user_id: account.id, public_identity_key: registration.publicIdentityKey, label: registration.label, last_seen_at: new Date() }, { transaction });
        const { tokens } = await createSession(device, transaction);
        return { ...tokens, deviceId: device.id, user: profile(account) };
      });
      if (!result.error || result.error.code === "DEVICE_LIMIT") await delivery.remove(challengeId).catch(() => {});
      return unwrap(result);
    },

    async authenticate(accessToken) {
      let claims;
      try {
        if (typeof accessToken !== "string" || accessToken.length > 4096) throw denied();
        claims = jwt.verify(accessToken, config.publicKey, { algorithms: ["RS256"], issuer: config.issuer, audience: config.audience, clockTolerance: 5 });
        for (const key of ["sub", "sid", "did"]) if (typeof claims[key] !== "string" || !/^[0-9a-f-]{36}$/i.test(claims[key])) throw denied();
      } catch { throw denied(); }
      const session = await Session.findByPk(claims.sid);
      if (!active(session) || session.device_id !== claims.did) throw denied();
      const device = await Device.findByPk(claims.did);
      if (!device || device.user_id !== claims.sub || device.status !== "active") throw denied();
      const account = await User.findByPk(claims.sub);
      if (!account || account.deleted_at) throw denied();
      return { userId: account.id, deviceId: device.id, sessionId: session.id };
    },

    async refresh({ refreshToken }) {
      const id = refreshToken.split(".")[0];
      const initial = await Session.findByPk(id);
      const owner = initial && await Device.findByPk(initial.device_id);
      if (!owner) throw denied();
      return unwrap(await connection.transaction(async (transaction) => {
        const account = await User.findByPk(owner.user_id, { transaction, lock: transaction.LOCK.UPDATE });
        const device = await Device.findByPk(owner.id, { transaction });
        const session = await Session.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!account || account.deleted_at || !device || device.status !== "active" || !session || !equalHash(session.refresh_hash, hash(refreshToken))) return failure(denied());
        if (session.rotated_at) {
          await Session.update({ revoked_at: new Date() }, { where: { token_family: session.token_family, revoked_at: null }, transaction });
          return failure(denied()); // Reuse revocation must commit, not roll back.
        }
        if (!active(session)) return failure(denied());
        const created = await createSession(device, transaction, session.token_family, session.expires_at);
        await session.update({ rotated_at: new Date(), revoked_at: new Date(), replaced_by_id: created.session.id }, { transaction });
        return { ...created.tokens, deviceId: device.id };
      }));
    },

    logout(actor) {
      return withAccount(actor, async ({ session, transaction }) => {
        await Session.update({ revoked_at: new Date() }, { where: { token_family: session.token_family, revoked_at: null }, transaction });
        return { signedOut: true };
      });
    },
    getProfile(actor) { return withAccount(actor, async ({ account }) => profile(account)); },
    updateProfile(actor, input) {
      return withAccount(actor, async ({ account, transaction }) => {
        const patch = {};
        if (input.displayName !== undefined) patch.display_name = input.displayName;
        if (input.privacySettings !== undefined) patch.privacy_settings = { ...account.privacy_settings, ...input.privacySettings };
        await account.update(patch, { transaction });
        return profile(account);
      });
    },
    listDevices(actor) {
      return withAccount(actor, async ({ account, transaction }) => {
        const devices = await Device.findAll({ where: { user_id: account.id }, order: [["status", "ASC"], ["created_at", "DESC"], ["id", "DESC"]], limit: 101, transaction });
        return { hasMore: devices.length > 100, devices: devices.slice(0, 100).map((item) => ({ id: item.id, label: item.label, status: item.status, current: item.id === actor.deviceId, lastSeenAt: item.last_seen_at, createdAt: item.created_at })) };
      });
    },
    revokeDevice(actor, id) {
      return withAccount(actor, async ({ account, transaction }) => {
        const device = await Device.findOne({ where: { id, user_id: account.id }, transaction });
        if (!device) return failure(new ApiError(404, "NOT_FOUND", "Device not found"));
        await device.update({ status: "revoked" }, { transaction });
        await Session.update({ revoked_at: new Date() }, { where: { device_id: id, revoked_at: null }, transaction });
        return { revoked: true };
      });
    },
    deleteAccount(actor) {
      return withAccount(actor, async ({ account, transaction }) => {
        await repository.revokeUserDevices(transaction, account.id, new Date());
        await account.update({ deleted_at: new Date(), display_name: null, avatar_ref: null, privacy_settings: {} }, { transaction });
        await Challenge.update({ consumed_at: new Date() }, { where: { phone_e164: account.phone_e164, consumed_at: null }, transaction });
        return { deleted: true };
      });
    },
  };
};
