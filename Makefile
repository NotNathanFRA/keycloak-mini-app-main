COMPOSE ?= docker compose
SERVICE ?= app

.PHONY: help build up up-keycloak up-lab down logs test

help:
	@printf "%s\n" \
		"Targets:" \
		"  make build   Build the Docker image" \
		"  make up      Start the full lab stack (app + Keycloak)" \
		"  make up-keycloak Start only Keycloak for local OIDC tests" \
		"  make up-lab  Start the app and Keycloak together" \
		"  make down    Stop the containers" \
		"  make logs    Follow application logs" \
		"  make test    Run tests in Docker"

build:
	$(COMPOSE) build $(SERVICE)

up:
	$(COMPOSE) up --build app keycloak

up-keycloak:
	$(COMPOSE) up keycloak

up-lab:
	$(COMPOSE) up --build app keycloak

down:
	$(COMPOSE) down --remove-orphans

logs:
	$(COMPOSE) logs -f $(SERVICE)

test:
	$(COMPOSE) run --rm $(SERVICE) npm test
