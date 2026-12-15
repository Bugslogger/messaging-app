const ApiError = require("../utils/helpers/api-error");

exports.available = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (!req.app.locals.authService) return next(new ApiError(503, "AUTH_UNAVAILABLE", "Authentication is not configured"));
  next();
};

exports.authenticate = async (req, res, next) => {
  try {
    const header = req.get("authorization");
    if (!header || !/^Bearer [^\s]+$/.test(header)) throw new ApiError(401, "AUTH_INVALID", "Authentication failed");
    req.actor = await req.app.locals.authService.authenticate(header.slice(7));
    next();
  } catch (error) { next(error); }
};
