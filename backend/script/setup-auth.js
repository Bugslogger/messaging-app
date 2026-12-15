const fs = require("node:fs");
const path = require("node:path");
const { generateKeyPairSync, randomBytes } = require("node:crypto");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const setup = () => {
  if (process.env.NODE_ENV !== "development") throw new Error("Development auth setup requires NODE_ENV=development");
  const envFile = path.join(__dirname, "..", ".env");
  if (!fs.existsSync(envFile)) throw new Error("Create backend/.env from .env.example first");
  const directory = path.join(__dirname, "..", "..", ".local", "auth");
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const privatePath = path.join(directory, "jwt-private.pem");
  const publicPath = path.join(directory, "jwt-public.pem");
  if (!fs.existsSync(privatePath) && !fs.existsSync(publicPath)) {
    const keys = generateKeyPairSync("rsa", { modulusLength: 3072,
      privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
    fs.writeFileSync(privatePath, keys.privateKey, { flag: "wx", mode: 0o600 });
    fs.writeFileSync(publicPath, keys.publicKey, { flag: "wx", mode: 0o600 });
  }
  if (!fs.existsSync(privatePath) || !fs.existsSync(publicPath)) throw new Error("Partial signing key setup; existing files were preserved");
  let env = fs.readFileSync(envFile, "utf8");
  const values = {
    AUTH_ENABLED: "true", JWT_PRIVATE_KEY_PATH: "../.local/auth/jwt-private.pem", JWT_PUBLIC_KEY_PATH: "../.local/auth/jwt-public.pem",
    OTP_PEPPER: process.env.OTP_PEPPER || randomBytes(32).toString("hex"), OTP_PROVIDER: "development",
  };
  for (const [name, value] of Object.entries(values)) {
    const expression = new RegExp(`^${name}=.*$`, "m");
    env = expression.test(env) ? env.replace(expression, `${name}=${value}`) : `${env.trimEnd()}\n${name}=${value}\n`;
    process.env[name] = value;
  }
  // Validate matching keys and configuration before enabling the local feature.
  require("../config/auth.config")();
  fs.writeFileSync(envFile, env, { mode: 0o600 });
  console.log("Development auth configured. Signing keys and OTP delivery files stay under ignored .local/. No secret values printed.");
};

try { setup(); } catch { console.error("Development auth setup failed; inspect environment and existing key files. No existing keys were overwritten."); process.exitCode = 1; }
