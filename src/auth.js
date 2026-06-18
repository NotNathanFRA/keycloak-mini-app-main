const { Issuer, generators } = require("openid-client");

const clientCache = new Map();

const MOCK_CLAIMS = {
  sub: "mock-user-001",
  preferred_username: "demo.student",
  name: "Demo Student",
  email: "demo.student@example.com",
  realm_access: {
    roles: ["student", "iam-lab"]
  }
};

function buildIdentity({ mode, claims }) {
  const realmRoles = Array.isArray(claims.realm_access?.roles)
    ? claims.realm_access.roles
    : [];
  const resourceRoles = Object.values(claims.resource_access || {})
    .flatMap((resource) => resource.roles || []);
  const roles = [...new Set([...realmRoles, ...resourceRoles])];

  return {
    mode,
    loggedInAt: new Date().toISOString(),
    claims,
    profile: {
      sub: claims.sub || "unknown",
      preferred_username: claims.preferred_username || claims.email || "unknown",
      name: claims.name || "",
      email: claims.email || "",
      roles
    }
  };
}

function createMockIdentity() {
  return buildIdentity({
    mode: "mock",
    claims: MOCK_CLAIMS
  });
}

function getCallbackUrl(config) {
  return `${config.appBaseUrl.replace(/\/$/, "")}/callback`;
}

async function getOidcClient(config) {
  const cacheKey = JSON.stringify({
    issuer: config.oidcIssuerUrl,
    clientId: config.oidcClientId,
    clientSecret: config.oidcClientSecret,
    callback: getCallbackUrl(config)
  });

  if (!clientCache.has(cacheKey)) {
    clientCache.set(
      cacheKey,
      Issuer.discover(config.oidcIssuerUrl).then((issuer) => new issuer.Client({
        client_id: config.oidcClientId,
        client_secret: config.oidcClientSecret,
        redirect_uris: [getCallbackUrl(config)],
        response_types: ["code"]
      }))
    );
  }

  return clientCache.get(cacheKey);
}

function createOidcState(req) {
  const state = generators.state();
  const nonce = generators.nonce();

  req.session.oidc = {
    state,
    nonce
  };

  return { state, nonce };
}

function consumeOidcState(req) {
  const oidcState = req.session.oidc || null;
  delete req.session.oidc;
  return oidcState;
}

module.exports = {
  buildIdentity,
  createMockIdentity,
  getCallbackUrl,
  getOidcClient,
  createOidcState,
  consumeOidcState
};
