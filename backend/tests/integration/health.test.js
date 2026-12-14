const request = require("supertest");
const app = require("../../app");

describe("P0 service endpoints", () => {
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
    for (const path of Object.keys(response.body.paths)) {
      expect((await request(app).get(path)).status).toBe(200);
    }
  });
});
