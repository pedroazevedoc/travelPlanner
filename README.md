# Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-08

Aplicação web construída com **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, **Prisma ORM 8 (MongoDB)** e **NextAuth v4** para descoberta, planejamento e organização de viagens.

**Navegação rápida:** [Pré-requisitos](#pré-requisitos) · [Início rápido](#início-rápido-do-zero) · [Comandos do Makefile](#comandos-do-makefile) · [Rotas](#rotas-principais) · [Estrutura](#estrutura-do-projeto) · [Documentação](#documentação-relacionada)

---

## Pré-requisitos

- **Com Docker (recomendado):** Docker Engine, Docker Compose v2+ e GNU `make`
- **Sem Docker (local):** Node.js 24+ (necessário para execução nativa de TypeScript no `db:seed`), npm e MongoDB >= 8.0

---

## Início rápido (do zero)

### 1. Clonar o repositório e criar o `.env`

```bash
git clone <url-do-repositorio>
cd travel-planner
cp .env.example .env
```

### 2. Configurar as variáveis de ambiente (`.env`)

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `DATABASE_URL` | String de conexão do MongoDB >= 8.0 (com nome do banco no path) | `mongodb+srv://...mongodb.net/travel-planner?...` |
| `NODE_ENV` | Ambiente de execução | `development` |
| `NEXTAUTH_SECRET` | Segredo do NextAuth (gere com `openssl rand -base64 32`) | `<chave-aleatoria>` |
| `NEXTAUTH_URL` | URL base da aplicação | `http://localhost:3000` |
| `GOOGLE_CLIENT_ID` | Client ID OAuth (Google Cloud Console) | `<google-client-id>` |
| `GOOGLE_CLIENT_SECRET` | Client Secret OAuth (callback: `/api/auth/callback/google`) | `<google-client-secret>` |

### 3. Subir o ambiente com Docker + Makefile

Escolha como deseja conectar o MongoDB:

#### Opção A — MongoDB Atlas (padrão)

Com o `DATABASE_URL` do Atlas configurado no `.env`:

```bash
make up-build
```

Em outro terminal, inicialize as coleções e (opcionalmente) popule o catálogo inicial:

```bash
make db-init
make db-seed
```

#### Opção B — MongoDB 8 local em container (`local-db`)

1. No `.env`, aponte `DATABASE_URL` para o serviço `mongo` do Compose (já configurado com replica set `rs0`, requisito do Prisma 8):

    ```env
    DATABASE_URL="mongodb://mongo:27017/travel-planner?replicaSet=rs0&directConnection=true"
    ```

2. Suba a aplicação junto com o MongoDB 8 local:

    ```bash
    make up-local-db
    ```

3. Aguarde os containers ficarem `healthy` (`make ps`) e inicialize o banco:

    ```bash
    make db-init
    make db-seed
    ```

> **Dica:** Se a porta `3000` estiver ocupada no host, informe outra porta sem editar arquivos: `make up APP_PORT=3001`.

---

## Comandos do Makefile

Execute `make` (sem argumentos) para listar todos os comandos e variáveis disponíveis. Os mais usados no dia a dia:

| Comando | Descrição |
| --- | --- |
| `make up` / `make up-d` | Sobe o ambiente de desenvolvimento (foreground / background) |
| `make up-local-db` | Sobe a aplicação + MongoDB 8 local (`--profile local-db`) |
| `make up-fresh` | Reconstrói a imagem e renova volumes (use após alterar `package.json`) |
| `make down` | Encerra os containers preservando os volumes |
| `make ps` / `make logs` | Exibe status/healthcheck ou acompanha logs da aplicação |
| `make contract-emit` | Reemite `contract.json` e `contract.d.ts` após editar `contract.prisma` |
| `make db-init` / `make db-seed` | Inicializa coleções/índices e popula o catálogo no MongoDB |
| `make check` | Executa `lint` e `typecheck` dentro do container |
| `make shadcn COMP=<nome>` | Adiciona um componente `shadcn/ui` sincronizado com o host |
| `make build-prod` | Gera a imagem mínima de produção (`target: runner` / `standalone`) |

<details>
<summary><strong>Prefere rodar localmente (sem Docker)?</strong></summary>

1. Instale as dependências:
   ```bash
   make install-local
   ```
2. Inicialize o banco e (opcionalmente) popule o catálogo:
   ```bash
   npx prisma db init
   npm run db:seed
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   make dev-local
   ```

Outros atalhos locais disponíveis: `make lint-local` e `make typecheck-local`.

</details>

---

## Rotas principais

| Rota | Descrição | Autenticação |
| --- | --- | :---: |
| `/` | Landing page | Não |
| `/login` | Login com Google (NextAuth) | Não |
| `/explorar` | Vitrine do catálogo com busca, filtros e Quick View | Não |
| `/viagens` | Minhas viagens com KPIs, filtros, CRUD e detalhes em `/viagens/[id]` | Sim |
| `/favoritos` | Favoritos integrados ao carrinho | Sim |
| `/perfil` | Perfil e preferências do usuário | Sim |

---

## Estrutura do projeto

```text
travel-planner/
├── src/
│   ├── app/             # Rotas App Router, layouts, globals.css e _components/data-access/actions por rota
│   ├── components/      # Componentes compartilhados e primitivos shadcn/ui (ui/)
│   ├── hooks/           # Hooks reutilizáveis (use-google-auth, use-mobile)
│   ├── lib/             # AuthOptions, adapter Prisma 8, helpers de sessão, schemas Zod e utilitários
│   ├── prisma/          # contract.prisma, artefatos emitidos, cliente singleton (db.ts) e seed
│   ├── providers/       # AuthProvider (NextAuth) e ThemeProvider (next-themes)
│   └── services/        # Serviços compartilhados (cart, catalog, favorites, trips)
├── migrations/          # Migrations e snapshots do Prisma 8
├── public/              # Arquivos estáticos
├── docs/                # Documentação de produto e arquitetura
├── Dockerfile           # Build multi-stage (dev + runner standalone)
├── compose.yaml         # Orquestração de desenvolvimento (app + mongo:8 opcional)
├── Makefile             # Atalhos padronizados para Docker, Prisma e qualidade
└── prisma.config.ts     # Configuração do Prisma ORM 8
```

---

## Documentação relacionada

- [Visão geral do produto](./docs/project-overview.md) — Funcionalidades implementadas e escopo atual.
- [Arquitetura e decisões técnicas](./docs/architecture.md) — Stack, versões, estrutura detalhada e configurações.
