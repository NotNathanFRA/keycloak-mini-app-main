const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const { createApp } = require("../src/app");

test("GET /health returns ok", async () => {
  const app = createApp({ AUTH_MODE: "mock" });
  const response = await request(app).get("/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
  assert.equal(response.body.authMode, "mock");
});

test("mock mode grants access to /profile after login", async () => {
  const app = createApp({ AUTH_MODE: "mock" });
  const agent = request.agent(app);

  const loginResponse = await agent.get("/login");
  assert.equal(loginResponse.status, 302);
  assert.equal(loginResponse.headers.location, "/profile");

  const profileResponse = await agent.get("/profile");
  assert.equal(profileResponse.status, 200);
  assert.match(profileResponse.text, /demo\.student/);
  assert.match(profileResponse.text, /mock-user-001/);
});

test("/profile redirects to / when no session exists", async () => {
  const app = createApp({ AUTH_MODE: "mock" });
  const response = await request(app).get("/profile");

  assert.equal(response.status, 302);
  assert.equal(response.headers.location, "/");
});

test("oidc mode without required variables returns a clear configuration error", async () => {
  const app = createApp({
    AUTH_MODE: "oidc",
    APP_BASE_URL: "http://localhost:3000",
    SESSION_SECRET: "test-secret",
    OIDC_ISSUER_URL: "",
    OIDC_CLIENT_ID: "",
    OIDC_CLIENT_SECRET: ""
  });

  const response = await request(app).get("/login");

  assert.equal(response.status, 500);
  assert.match(response.text, /Configuration OIDC incomplète/);
  assert.match(response.text, /OIDC_ISSUER_URL/);
  assert.match(response.text, /OIDC_CLIENT_ID/);
  assert.match(response.text, /OIDC_CLIENT_SECRET/);
});
