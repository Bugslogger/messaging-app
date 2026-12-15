const http = require("http");
const { io: connect } = require("socket.io-client");
const createSocketServer = require("../../websocket/create-server");

test("P0 transport rejects unauthenticated clients before admitting a connection", async () => {
  const server = http.createServer();
  const io = createSocketServer(server);
  const admitted = jest.fn();
  io.on("connection", admitted);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const client = connect(`http://127.0.0.1:${server.address().port}`, { reconnection: false, timeout: 2000 });
  try {
    const error = await new Promise((resolve, reject) => {
      client.on("connect_error", resolve);
      client.on("connect", () => reject(new Error("Unauthenticated client connected")));
    });
    expect(error.data).toEqual({ code: "AUTH_REQUIRED" });
    expect(admitted).not.toHaveBeenCalled();
  } finally {
    client.disconnect();
    await new Promise((resolve) => io.close(resolve));
  }
});
