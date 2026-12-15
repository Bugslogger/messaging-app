process.env.RATE_LIMIT = "2";
const request = require("supertest");
const app = require("../../app");

test("malformed API requests consume the abuse budget before JSON parsing", async () => {
  const malformed = () => request(app).post("/api/v1/test").set("Content-Type", "application/json").send("{");
  expect((await malformed()).status).toBe(400);
  expect((await malformed()).status).toBe(400);
  const limited = await malformed();
  expect(limited.status).toBe(429);
  expect(limited.body.error.code).toBe("RATE_LIMITED");
  expect(limited.body.error.requestId).toBe(limited.headers["x-request-id"]);
  expect((await request(app).get("/health")).status).toBe(200);
});
