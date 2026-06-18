# Mini App IAM pour TP Keycloak

Mini application **Node/Express** volontairement simple pour un TP IAM.  
Le projet démarre avec **l'application et Keycloak déjà fournis en Docker** afin que le TP porte sur la **configuration OIDC** et non sur l'installation de Keycloak.

## Objectif pédagogique

Cette application permet aux élèves de :

- lancer un projet Dockerisé sans installation locale Node
- disposer immédiatement d'une interface graphique et d'un Keycloak fonctionnels
- se concentrer sur l'issuer, le client, le secret, les redirections et les claims
- observer les claims utilisateur sur une page profil minimaliste

## Principe du TP

Le projet fournit déjà :

- l'application web
- un Keycloak local prêt à démarrer
- un realm d'exemple `iam-lab`
- un client OIDC `mini-app`
- un utilisateur de test

Les élèves n'ont donc pas à installer Keycloak ni à construire une stack technique.  
Leur travail consiste à comprendre et ajuster la configuration OIDC côté application et côté Keycloak.

## Démarrage rapide

Le projet privilégie `make` et Docker.

```bash
cp .env.example .env
make build
make up
```

Application disponible sur [http://localhost:3000](http://localhost:3000).  
Avec `make up`, Keycloak démarre aussi sur [http://keycloak.localtest.me:8080](http://keycloak.localtest.me:8080).

## Commandes disponibles

```bash
make build
make up
make up-keycloak
make up-lab
make down
make logs
make test
```

## Passage à Keycloak

### Ce qui est déjà prêt

`make up` démarre désormais toute la pile.  
Si tu veux lancer uniquement Keycloak pour un test ciblé :

```bash
make up-keycloak
```

Ou la pile complète application + Keycloak :

```bash
make up-lab
```

Configuration fournie au démarrage :

- Admin console : [http://keycloak.localtest.me:8080](http://keycloak.localtest.me:8080)
- Realm importé : `iam-lab`
- Client importé : `mini-app`
- Secret client : `mini-app-secret`
- Utilisateur de test : `student`
- Mot de passe : `student123!`
- Compte admin Keycloak : `admin` / `admin`

### Configuration OIDC à utiliser dans l'application

Pour ce TP, l'application doit utiliser :

```env
AUTH_MODE=oidc
APP_BASE_URL=http://localhost:3000
OIDC_ISSUER_URL=http://keycloak.localtest.me:8080/realms/iam-lab
OIDC_CLIENT_ID=mini-app
OIDC_CLIENT_SECRET=mini-app-secret
```

Pourquoi cette URL :

- le navigateur de l'élève atteint `keycloak.localtest.me:8080` via le port publié sur la machine locale
- le conteneur de l'application résout le même nom via l'alias réseau Docker
- on évite ainsi le piège de `localhost` dans le conteneur et celui du nom de conteneur dans le navigateur
- l'application attend maintenant que Keycloak soit réellement prêt avant de démarrer, pour éviter les erreurs `ECONNREFUSED` au clic sur "Se connecter"

### Paramètres Keycloak déjà préconfigurés

Le client importé dans le realm est déjà configuré avec :

```text
http://localhost:3000/callback
```

comme URI de redirection, et :

```text
http://localhost:3000
```

comme Web Origin.

### Déroulé conseillé pour les élèves

1. Lancer la pile avec `make up`.
2. Ouvrir l'application sur [http://localhost:3000](http://localhost:3000).
3. Cliquer sur `Se connecter`.
4. S'authentifier dans Keycloak avec `student` / `student123!`.
5. Observer les claims affichés sur `/profile`.
6. Modifier ensuite la configuration du client, du realm ou de l'application selon les objectifs du TP.

### Variables du `.env`

Le `.env.example` du projet est déjà aligné avec ce scénario.  
Pour un démarrage immédiat en mode OIDC local, utilise :

```bash
cp .env.example .env
```

## Routes utiles

- `GET /` page d'accueil
- `GET /login` connexion mock ou redirection OIDC
- `GET /callback` retour OIDC
- `GET /profile` page protégée affichant les claims
- `GET|POST /logout` déconnexion locale
- `GET /health` endpoint simple de vérification

## Notes

- La session est stockée en mémoire, ce qui est suffisant pour un TP.
- La déconnexion est locale à l'application et ne ferme pas la session SSO côté Keycloak.
- Si `AUTH_MODE=oidc` est activé sans configuration complète, l'application affiche une erreur explicite au lieu d'échouer silencieusement.
- Le nom `keycloak.localtest.me` est choisi pour être utilisable à la fois depuis le navigateur local et depuis le réseau Docker du projet.
