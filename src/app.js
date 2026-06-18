const express = require("express");
const session = require("express-session");
const {
  createMockIdentity,
  buildIdentity,
  getCallbackUrl,
  getOidcClient,
  createOidcState,
  consumeOidcState
} = require("./auth");
const { readConfig, getOidcConfigurationError } = require("./config");
const { renderHome, renderProfile, renderError } = require("./render");

function createApp(overrides = {}) {
  const config = readConfig({ ...process.env, ...overrides });
  const app = express();

  app.use(express.urlencoded({ extended: false }));
  app.use(session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax"
    }
  }));

  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      authMode: config.authMode
    });
  });

  app.get("/", (req, res) => {
    const oidcError = getOidcConfigurationError(config);
    res.send(renderHome({
      config,
      identity: req.session.identity || null,
      oidcError
    }));
  });

  app.get("/login", async (req, res) => {
    if (config.authMode === "mock") {
      req.session.identity = createMockIdentity();
      return res.redirect("/profile");
    }

    const oidcError = getOidcConfigurationError(config);
    if (oidcError) {
      return res.status(500).send(renderError({
        title: oidcError.title,
        message: oidcError.message,
        details: oidcError.missingKeys
      }));
    }

    try {
      const client = await getOidcClient(config);
      const { state, nonce } = createOidcState(req);
      const authorizationUrl = client.authorizationUrl({
        scope: "openid profile email",
        response_type: "code",
        redirect_uri: getCallbackUrl(config),
        state,
        nonce
      });

      return res.redirect(authorizationUrl);
    } catch (error) {
      return res.status(502).send(renderError({
        title: "Connexion Keycloak indisponible",
        message: "Impossible d'initialiser le client OIDC.",
        details: [error.message]
      }));
    }
  });

  app.get("/callback", async (req, res) => {
    if (config.authMode !== "oidc") {
      return res.status(400).send(renderError({
        title: "Callback inutilisable",
        message: "La route /callback est réservée au mode OIDC."
      }));
    }

    const oidcError = getOidcConfigurationError(config);
    if (oidcError) {
      return res.status(500).send(renderError({
        title: oidcError.title,
        message: oidcError.message,
        details: oidcError.missingKeys
      }));
    }

    const oidcState = consumeOidcState(req);
    if (!oidcState) {
      return res.status(400).send(renderError({
        title: "Session expirée",
        message: "L'état OIDC n'a pas été retrouvé en session."
      }));
    }

    try {
      const client = await getOidcClient(config);
      const params = client.callbackParams(req);
      const tokenSet = await client.callback(
        getCallbackUrl(config),
        params,
        {
          state: oidcState.state,
          nonce: oidcState.nonce
        }
      );

      req.session.identity = buildIdentity({
        mode: "oidc",
        claims: tokenSet.claims()
      });

      return res.redirect("/profile");
    } catch (error) {
      return res.status(502).send(renderError({
        title: "Authentification échouée",
        message: "Le retour OIDC n'a pas pu être validé.",
        details: [error.message]
      }));
    }
  });

  app.get("/profile", (req, res) => {
    if (!req.session.identity) {
      return res.redirect("/");
    }

    return res.send(renderProfile(req.session.identity));
  });

  function handleLogout(req, res) {
    req.session.destroy(() => {
      res.redirect("/");
    });
  }

  app.get("/logout", handleLogout);
  app.post("/logout", handleLogout);

  return app;
}

module.exports = {
  createApp
};
