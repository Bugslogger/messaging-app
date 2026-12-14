const { randomUUID } = require("crypto");

module.exports = (req, res, next) => {
  const supplied = req.get("x-request-id");
  const requestId = supplied && /^[a-zA-Z0-9_-]{1,64}$/.test(supplied) ? supplied : randomUUID();
  req.requestId = requestId;
  res.set("x-request-id", requestId);
  next();
};
