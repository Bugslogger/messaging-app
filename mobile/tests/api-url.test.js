const { getApiUrl } = require("../src/utils/api-url");

test("development Android requests target the host rather than the emulator itself", () => {
  expect(getApiUrl("android", true)).toBe("http://10.0.2.2:4000");
  expect(getApiUrl("ios", true)).toBe("http://localhost:4000");
});

test("release builds do not fall back to plaintext loopback endpoints", () => {
  expect(getApiUrl("android", false)).toBeNull();
  expect(getApiUrl("ios", false)).toBeNull();
});
