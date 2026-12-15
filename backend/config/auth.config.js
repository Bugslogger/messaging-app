const fs = require("node:fs");
const path = require("node:path");
const { createPrivateKey, createPublicKey } = require("node:crypto");

module.exports = () => {
  if (process.env.AUTH_ENABLED !== "true") return null;
  const readKey = (name) => {
    if (!process.env[name]) throw new Error(`${name} is required when auth is enabled`);
    return fs.readFileSync(path.resolve(__dirname, "..", process.env[name]), "utf8");
  };
  const privateKey = createPrivateKey(readKey("JWT_PRIVATE_KEY_PATH"));
  const publicKey = createPublicKey(readKey("JWT_PUBLIC_KEY_PATH"));
  if (privateKey.asymmetricKeyType !== "rsa" || privateKey.asymmetricKeyDetails.modulusLength < 2048 ||
      !createPublicKey(privateKey).export({ type: "spki", format: "der" }).equals(publicKey.export({ type: "spki", format: "der" }))) {
    throw new Error("JWT signing requires a matching RSA key pair of at least 2048 bits");
  }
  const otpPepper = process.env.OTP_PEPPER;
  if (!otpPepper || !/^[0-9a-f]{64,}$/i.test(otpPepper)) throw new Error("OTP_PEPPER must contain at least 32 random bytes as hex");
  const provider = process.env.OTP_PROVIDER || "disabled";
  if (provider === "development" && process.env.NODE_ENV !== "development") throw new Error("Development OTP delivery is only available in development");
  if (!["development", "webhook"].includes(provider)) throw new Error("Configure an OTP delivery provider before enabling auth");
  if (provider === "webhook" && (!process.env.SMS_WEBHOOK_URL || new URL(process.env.SMS_WEBHOOK_URL).protocol !== "https:" || !process.env.SMS_API_KEY)) {
    throw new Error("Webhook SMS delivery requires HTTPS and an API key");
  }
  return {
    privateKey, publicKey, otpPepper, provider,
    issuer: "messaging-platform", audience: "messaging-mobile",
    accessSeconds: 300, refreshSeconds: 30 * 24 * 3600,
    otpSeconds: 300, resendSeconds: 60, maxAttempts: 5, phoneHourlyLimit: 5, ipHourlyLimit: 30,
    developmentDirectory: path.resolve(__dirname, "..", "..", ".local", "otp"),
    webhookUrl: process.env.SMS_WEBHOOK_URL, webhookKey: process.env.SMS_API_KEY,
  };
};
