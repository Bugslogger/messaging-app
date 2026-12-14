module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.statusCode || error.status || 500;
  const code = error.type === "entity.parse.failed" ? "INVALID_JSON" :
    error.type === "entity.too.large" ? "PAYLOAD_TOO_LARGE" : "INTERNAL_ERROR";
  res.status(status).json({
    error: {
      code,
      message: status >= 500 ? "An unexpected error occurred" :
        status === 413 ? "Request body too large" : "Invalid request",
      requestId: req.requestId,
    },
  });
};
