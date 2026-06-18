function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function layout({ title, content }) {
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f5efe6;
        --card: #fffdf9;
        --text: #1d1d1b;
        --muted: #61584f;
        --accent: #8b4513;
        --accent-soft: #f0d8c2;
        --border: #dcc3ad;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "Iowan Old Style", "Palatino Linotype", serif;
        background:
          radial-gradient(circle at top left, rgba(139, 69, 19, 0.12), transparent 30%),
          linear-gradient(180deg, #f8f2ea 0%, var(--bg) 100%);
        color: var(--text);
      }
      main {
        max-width: 860px;
        margin: 0 auto;
        padding: 48px 20px 72px;
      }
      .card {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 18px;
        padding: 28px;
        box-shadow: 0 16px 32px rgba(70, 39, 15, 0.08);
      }
      h1, h2 {
        margin-top: 0;
        font-weight: 700;
      }
      .lead {
        color: var(--muted);
        font-size: 1.05rem;
        line-height: 1.6;
      }
      .stack {
        display: grid;
        gap: 18px;
      }
      .pill {
        display: inline-block;
        padding: 6px 10px;
        border-radius: 999px;
        background: var(--accent-soft);
        color: var(--accent);
        font-size: 0.92rem;
        margin-right: 8px;
        margin-bottom: 8px;
      }
      .actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 22px;
      }
      button, a.button {
        border: 0;
        border-radius: 999px;
        background: var(--accent);
        color: white;
        padding: 12px 18px;
        font: inherit;
        text-decoration: none;
        cursor: pointer;
      }
      a.secondary, button.secondary {
        background: transparent;
        color: var(--accent);
        border: 1px solid var(--border);
      }
      pre {
        overflow: auto;
        background: #24170f;
        color: #fff7ef;
        padding: 18px;
        border-radius: 12px;
        font-size: 0.9rem;
      }
      ul {
        line-height: 1.6;
      }
      .meta {
        color: var(--muted);
        font-size: 0.95rem;
      }
    </style>
  </head>
  <body>
    <main>
      ${content}
    </main>
  </body>
</html>`;
}

function renderHome({ config, identity, oidcError }) {
  const statusLine = identity
    ? `<p class="lead">Session active pour <strong>${escapeHtml(identity.profile.preferred_username)}</strong>.</p>`
    : `<p class="lead">Aucune session active. Cette mini app permet de démontrer un branchement Keycloak progressivement.</p>`;

  const authBlock = identity
    ? `
      <div class="actions">
        <a class="button" href="/profile">Voir le profil</a>
        <form method="post" action="/logout">
          <button class="secondary" type="submit">Se déconnecter</button>
        </form>
      </div>
    `
    : `
      <div class="actions">
        <a class="button" href="/login">Se connecter</a>
      </div>
    `;

  const configBlock = oidcError
    ? `
      <div class="card">
        <h2>OIDC non configuré</h2>
        <p class="lead">${escapeHtml(oidcError.message)}</p>
        <ul>
          ${oidcError.missingKeys.map((key) => `<li><code>${escapeHtml(key)}</code></li>`).join("")}
        </ul>
      </div>
    `
    : "";

  return layout({
    title: "Mini App IAM",
    content: `
      <section class="card stack">
        <div>
          <span class="pill">AUTH_MODE=${escapeHtml(config.authMode)}</span>
          <span class="pill">Docker-first</span>
          <span class="pill">Keycloak ready</span>
        </div>
        <div>
          <h1>Mini App IAM pour TP Keycloak</h1>
          ${statusLine}
          <p class="meta">Mode courant: <strong>${escapeHtml(config.authMode)}</strong></p>
        </div>
        ${authBlock}
      </section>
      ${configBlock}
    `
  });
}

function renderProfile(identity) {
  return layout({
    title: "Profil",
    content: `
      <section class="card stack">
        <div>
          <span class="pill">Mode ${escapeHtml(identity.mode)}</span>
          ${identity.profile.roles.map((role) => `<span class="pill">${escapeHtml(role)}</span>`).join("")}
        </div>
        <div>
          <h1>Profil utilisateur</h1>
          <p class="lead">Cette page réutilise le même rendu en mode mock et en mode OIDC.</p>
          <p class="meta">Connecté le ${escapeHtml(identity.loggedInAt)}</p>
        </div>
        <div class="actions">
          <a class="button secondary" href="/">Retour</a>
          <form method="post" action="/logout">
            <button type="submit">Se déconnecter</button>
          </form>
        </div>
        <div>
          <h2>Claims</h2>
          <pre>${escapeHtml(JSON.stringify(identity.claims, null, 2))}</pre>
        </div>
      </section>
    `
  });
}

function renderError({ title, message, details = [] }) {
  return layout({
    title,
    content: `
      <section class="card stack">
        <div>
          <h1>${escapeHtml(title)}</h1>
          <p class="lead">${escapeHtml(message)}</p>
        </div>
        ${details.length > 0 ? `<ul>${details.map((detail) => `<li>${escapeHtml(detail)}</li>`).join("")}</ul>` : ""}
        <div class="actions">
          <a class="button secondary" href="/">Retour à l'accueil</a>
        </div>
      </section>
    `
  });
}

module.exports = {
  renderHome,
  renderProfile,
  renderError
};
