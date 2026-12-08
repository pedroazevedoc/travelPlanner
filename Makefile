SHELL := /usr/bin/env bash
.SHELLFLAGS := -eu -o pipefail -c
.DEFAULT_GOAL := help

# -----------------------------------------------------------------------------
# Variáveis configuráveis (sobrescreva via CLI, ex.: make up APP_PORT=3001)
# -----------------------------------------------------------------------------
COMPOSE    ?= docker compose
SERVICE    ?= app
APP_PORT   ?= 3000
PROD_IMAGE ?= travel-planner:prod

.PHONY: help \
	up up-d up-build up-fresh up-local-db up-local-db-d \
	down down-volumes ps logs shell build-prod \
	db-init db-seed db-migrate contract-emit \
	lint typecheck check shadcn \
	install-local dev-local lint-local typecheck-local

##@ Ajuda
help: ## Exibe esta lista de comandos disponíveis
	@awk 'BEGIN {FS = ":.*##"; printf "\nUso:\n  make \033[36m<comando>\033[0m [VAR=valor]\n"} \
		/^[a-zA-Z0-9_-]+:.*?##/ { printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2 } \
		/^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } ' $(MAKEFILE_LIST)
	@printf "\nVariáveis padrão: APP_PORT=%s | SERVICE=%s | PROD_IMAGE=%s\n\n" "$(APP_PORT)" "$(SERVICE)" "$(PROD_IMAGE)"

##@ Docker — Desenvolvimento
up: ## Sobe a aplicação em desenvolvimento (usa .env / Atlas)
	APP_PORT=$(APP_PORT) $(COMPOSE) up

up-d: ## Sobe a aplicação em background (-d)
	APP_PORT=$(APP_PORT) $(COMPOSE) up -d

up-build: ## Reconstrói a imagem e sobe a aplicação
	APP_PORT=$(APP_PORT) $(COMPOSE) up --build

up-fresh: ## Reconstrói a imagem e renova volumes (use após alterar package.json)
	APP_PORT=$(APP_PORT) $(COMPOSE) up --build -V

up-local-db: ## Sobe a aplicação + MongoDB 8 local (replica set rs0)
	APP_PORT=$(APP_PORT) $(COMPOSE) --profile local-db up

up-local-db-d: ## Sobe a aplicação + MongoDB 8 local em background (-d)
	APP_PORT=$(APP_PORT) $(COMPOSE) --profile local-db up -d

down: ## Encerra os containers preservando os volumes
	$(COMPOSE) --profile local-db down

down-volumes: ## Encerra os containers e remove todos os volumes (apaga dados locais!)
	$(COMPOSE) --profile local-db down -v

ps: ## Exibe o status e healthcheck dos containers
	$(COMPOSE) --profile local-db ps

logs: ## Acompanha os logs do container da aplicação
	$(COMPOSE) logs -f $(SERVICE)

shell: ## Abre um terminal bash dentro do container da aplicação
	$(COMPOSE) exec $(SERVICE) bash

build-prod: ## Gera a imagem mínima de produção (target runner / standalone)
	docker build --target runner -t $(PROD_IMAGE) .

##@ Banco de Dados & Prisma 8 (via container)
db-init: ## Inicializa coleções e índices do Prisma 8 no MongoDB
	$(COMPOSE) exec $(SERVICE) npx prisma db init

db-seed: ## Popula o catálogo inicial de destinos no MongoDB
	$(COMPOSE) exec $(SERVICE) npm run db:seed

db-migrate: ## Aplica as migrations pendentes do Prisma 8
	$(COMPOSE) exec $(SERVICE) npx prisma db migrate

contract-emit: ## Reemite contract.json e contract.d.ts a partir de contract.prisma
	$(COMPOSE) exec $(SERVICE) npm run contract:emit

##@ Qualidade & UI (via container)
lint: ## Executa o ESLint dentro do container
	$(COMPOSE) exec $(SERVICE) npm run lint

typecheck: ## Executa a checagem de tipos TypeScript dentro do container
	$(COMPOSE) exec $(SERVICE) npx tsc --noEmit

check: lint typecheck ## Executa lint e typecheck em sequência no container

shadcn: ## Adiciona componente shadcn/ui no container (ex.: make shadcn COMP=dialog)
	@test -n "$(COMP)" || (echo "Erro: informe COMP=<nome>. Exemplo: make shadcn COMP=dialog" >&2; exit 1)
	$(COMPOSE) exec $(SERVICE) npx shadcn@latest add $(COMP)

##@ Desenvolvimento Local (sem Docker)
install-local: ## Instala dependências localmente com npm ci
	npm ci

dev-local: ## Inicia o servidor Next.js localmente (sem Docker)
	npm run dev

lint-local: ## Executa o ESLint localmente
	npm run lint

typecheck-local: ## Executa a checagem de tipos TypeScript localmente
	npx tsc --noEmit
