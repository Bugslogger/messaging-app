const { Server } = require("socket.io");
const { CORS_ORIGINS } = require("../config/server.config");

module.exports = (server) => {
  const io = new Server(server, {
    cors: { origin: CORS_ORIGINS, credentials: false },
    maxHttpBufferSize: 256 * 1024,
    serveClient: false,
  });
  // P0 proves the transport lifecycle only. P1 must supply durable device auth
  // before any client or message handler can be admitted.
  io.use((socket, next) => {
    const error = new Error("Authentication required");
    error.data = { code: "AUTH_REQUIRED" };
    next(error);
  });
  return io;
};
