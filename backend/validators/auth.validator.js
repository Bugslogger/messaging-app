const yup = require("yup");
const ApiError = require("../utils/helpers/api-error");

const object = (fields) => yup.object(fields).noUnknown(true).required();
const phone = yup.string().matches(/^\+[1-9]\d{7,14}$/).required();
const uuid = yup.string().uuid().required();
const identity = yup.string().max(8192).test("public-key", "Invalid public key", (value) => {
  if (typeof value !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
  const decoded = Buffer.from(value, "base64");
  return decoded.length >= 32 && decoded.length <= 4096 && decoded.toString("base64") === value;
}).required();
const refresh = yup.string().max(100).matches(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.[A-Za-z0-9_-]{43}$/i).required();
const privacy = object({
  readReceipts: yup.boolean(),
  lastSeen: yup.string().oneOf(["everyone", "contacts", "nobody"]),
  profilePhoto: yup.string().oneOf(["everyone", "contacts", "nobody"]),
}).optional().default(undefined);

const schemas = {
  requestOtp: object({ phoneE164: phone }),
  verifyOtp: object({ phoneE164: phone, challengeId: uuid, code: yup.string().matches(/^\d{6}$/).required(), device: object({ publicIdentityKey: identity, label: yup.string().max(80) }) }),
  refresh: object({ refreshToken: refresh }),
  profile: object({ displayName: yup.string().trim().min(1).max(120), privacySettings: privacy }).test("patch", "Empty patch", (value) => value && Object.keys(value).length > 0),
  device: object({ id: uuid }),
  empty: object({}),
};

module.exports = (name, source = "body") => (req, res, next) => {
  try {
    req.validated = schemas[name].validateSync(req[source], { strict: true, abortEarly: true });
    next();
  } catch {
    next(new ApiError(400, "VALIDATION_ERROR", "Invalid request"));
  }
};
