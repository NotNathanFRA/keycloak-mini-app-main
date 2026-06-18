const REQUIRED_OIDC_KEYS = [
  "OIDC_ISSUER_URL",
  "OIDC_CLIENT_ID",
  "OIDC_CLIENT_SECRET"
];

function toAuthMode(rawMode) {
  const mode = String(rawMode || "mock").trim().toLowerCase();
  return mode === "oidc" ? "oidc" : "mock";
}

function readConfig(env = process.env) {
  const port = Number(env.PORT || 3000);
  const appBaseUrl = env.APP_BASE_URL || `http://localhost:${port}`;

  return {
    port,
    authMode: toAuthMode(env.AUTH_MODE),
    appBaseUrl,
    sessionSecret: env.SESSION_SECRET || "change-me-in-dev",
    oidcIssuerUrl: env.OIDC_ISSUER_URL || "",
    oidcClientId: env.OIDC_CLIENT_ID || "",
    oidcClientSecret: env.OIDC_CLIENT_SECRET || ""
  };
}

function getOidcMissingKeys(config) {
  const values = {
    OIDC_ISSUER_URL: config.oidcIssuerUrl,
    OIDC_CLIENT_ID: config.oidcClientId,
    OIDC_CLIENT_SECRET: config.oidcClientSecret
  };

  return REQUIRED_OIDC_KEYS.filter((key) => !String(values[key] || "").trim());
}

function getOidcConfigurationError(config) {
  if (config.authMode !== "oidc") {
    return null;
  }

  const missingKeys = getOidcMissingKeys(config);

  if (missingKeys.length === 0) {
    return null;
  }

  return {
    title: "Configuration OIDC incomplète",
    message: "Le mode OIDC est activé mais certaines variables d'environnement sont absentes.",
    missingKeys
  };
}

module.exports = {
  readConfig,
  getOidcConfigurationError
};
