const request = require("supertest");
jest.mock("../../services/infrastructure", () => ({
  check: jest.fn().mockResolvedValue({ postgres: "up", redis: "up" }),
}));
const app = require("../../app");
const dependencies = require("../../services/infrastructure");

describe("P0 service endpoints", () => {
  beforeEach(() => dependencies.check.mockResolvedValue({ postgres: "up", redis: "up" }));

  test.each(["postgres", "redis"])("readiness fails when %s is unavailable, while liveness stays healthy", async (dependency) => {
    dependencies.check.mockResolvedValue({ postgres: "up", redis: "up", [dependency]: "down" });
    const response = await request(app).get("/ready");
    expect(response.status).toBe(503);
    expect(response.body.data.status).toBe("not_ready");
    expect(response.body.data.checks[dependency]).toBe("down");
    expect((await request(app).get("/health")).status).toBe(200);
  });

  test("readiness reports ready only when both dependencies are available", async () => {
    const response = await request(app).get("/ready");
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ status: "ready", checks: { postgres: "up", redis: "up" } });
  });

  test("legacy authentication routes are unavailable", async () => {
    expect((await request(app).post("/api/auth/login").send({})).status).toBe(404);
  });

  test("request IDs reject attacker-controlled content and preserve safe IDs", async () => {
    const safe = await request(app).get("/health").set("x-request-id", "trace_123");
    expect(safe.headers["x-request-id"]).toBe("trace_123");
    const unsafe = await request(app).get("/health").set("x-request-id", "x".repeat(65));
    expect(unsafe.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });
  test("health returns the standard envelope and request id", async () => {
    const response = await request(app).get("/health");
    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("ok");
    expect(response.headers["x-request-id"]).toBeTruthy();
  });

  test("unknown routes return a safe error envelope", async () => {
    const response = await request(app).get("/missing");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
    expect(response.body.error.requestId).toBeTruthy();
  });

  test("invalid JSON produces a safe error with a request ID", async () => {
    const response = await request(app).post("/api/v1/test").set("Content-Type", "application/json").send("{");
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_JSON");
    expect(response.body.error.requestId).toBe(response.headers["x-request-id"]);
  });

  test("oversized JSON produces a 413 envelope", async () => {
    const response = await request(app).post("/api/v1/test").send({ value: "x".repeat(300000) });
    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });

  test("OpenAPI paths resolve against its server URL", async () => {
    const response = await request(app).get("/openapi.json");
    expect(response.body.servers[0].url).toBe("/");
    for (const path of ["/health", "/ready"]) {
      expect(response.body.paths[path].get).toBeTruthy();
      expect((await request(app).get(path)).status).toBe(200);
    }
    expect(response.body.paths["/api/v1/users/me"].get.security).toEqual([{ bearerAuth: [] }]);
  });
});
