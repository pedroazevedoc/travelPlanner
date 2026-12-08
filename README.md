# Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-08

Aplicação web construída com Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Prisma 8 (MongoDB) e NextAuth para descoberta, planejamento e organização de viagens.

## Pré-requisitos

Escolha uma das opções abaixo para rodar o projeto:

- **Com Docker (recomendado):** Docker Engine + Docker Compose v2+
- **Sem Docker (local):** Node.js 24+ (para execução nativa de TypeScript no `db:seed`), npm e MongoDB >= 8.0 (Atlas ou local)

## Configuração inicial (do zero)

1. Clone o repositório e entre na pasta do projeto:

```bash
git clone <url-do-repositorio>
cd travel-planner
```

2. Crie o arquivo `.env` a partir do modelo:

```bash
cp .env.example .env
```

3. Preencha as variáveis no `.env`:

- `DATABASE_URL` — string de conexão do MongoDB >= 8.0 (inclua o nome do banco no path, ex.: `/travel-planner`)
- `NODE_ENV` — ambiente (`development`)
- `NEXTAUTH_SECRET` — segredo usado pelo NextAuth (gere com `openssl rand -base64 32`)
- `NEXTAUTH_URL` — URL base da aplicação (`http://localhost:3000`)
- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` — credenciais OAuth do Google Cloud Console (com callback `http://localhost:3000/api/auth/callback/google`)

---

## Executando com Docker (Desenvolvimento)

### Opção A — Usando MongoDB Atlas (padrão)

Com o `DATABASE_URL` apontando para o seu cluster Atlas no `.env`, suba apenas o container da aplicação (com hot reload via Turbopack):

```bash
docker compose up --build
```

Na primeira execução, inicialize as coleções e (opcionalmente) popule o catálogo de destinos:

```bash
docker compose exec app npx prisma db init
docker compose exec app npm run db:seed
```

### Opção B — Usando MongoDB 8 local em container (`local-db`)

1. No `.env`, configure `DATABASE_URL` apontando para o serviço `mongo` do Compose (já configurado como replica set `rs0`, requisito do Prisma 8):

```env
DATABASE_URL="mongodb://mongo:27017/travel-planner?replicaSet=rs0&directConnection=true"
```

2. Suba a aplicação junto com o MongoDB 8 local:

```bash
docker compose --profile local-db up --build
```

3. Aguarde o container `mongo` ficar `healthy` e inicialize o banco e o seed:

```bash
docker compose exec app npx prisma db init
docker compose exec app npm run db:seed
```

### Comandos úteis no ambiente Docker

| Comando | Descrição |
| --- | --- |
| `docker compose up` | Inicia o servidor de desenvolvimento na porta `3000` |
| `docker compose down` | Encerra os containers preservando os volumes |
| `docker compose up --build -V` | Reconstroi a imagem e renova o volume `node_modules` após alterar `package.json` |
| `docker compose exec app npm run contract:emit` | Reemite `contract.json` e `contract.d.ts` após editar `src/prisma/contract.prisma` |
| `docker compose exec app npx shadcn@latest add <comp>` | Adiciona componentes `shadcn/ui` sincronizados com o host |
| `docker compose exec app npm run lint` | Executa o ESLint dentro do container |
| `docker build --target runner -t travel-planner:prod .` | Gera a imagem mínima de produção (`output: "standalone"`) |

---

## Executando localmente (sem Docker)

1. Instale as dependências:

```bash
npm install
```

2. Inicialize as coleções no MongoDB e (opcionalmente) popule o catálogo inicial:

```bash
npx prisma db init
npm run db:seed
```

3. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

---

## Rotas disponíveis em desenvolvimento

- [http://localhost:3000](http://localhost:3000) — landing page
- [http://localhost:3000/login](http://localhost:3000/login) — login com Google
- [http://localhost:3000/explorar](http://localhost:3000/explorar) — vitrine do catálogo com busca, filtros e Quick View
- [http://localhost:3000/viagens](http://localhost:3000/viagens) — minhas viagens com KPIs, filtros, CRUD e detalhes em `/viagens/[id]` (requer autenticação)
- [http://localhost:3000/perfil](http://localhost:3000/perfil) — perfil e preferências (requer autenticação)
- [http://localhost:3000/favoritos](http://localhost:3000/favoritos) — favoritos integrados ao carrinho (requer autenticação)

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento (`next dev`) |
| `npm run build` | Gera o build de produção (`next build`) |
| `npm run start` | Inicia o servidor em modo produção (`next start`) |
| `npm run lint` | Executa a verificação de lint (`eslint`) |
| `npm run contract:emit` | Emite `contract.json` e `contract.d.ts` a partir de `src/prisma/contract.prisma` |
| `npm run db:seed` | Popula a coleção `catalog_items` no MongoDB (`src/prisma/seed-catalog.ts`) |

## Estrutura principal

- `src/app/` — Rotas do App Router (`/`, `/login`, `/api/auth/[...nextauth]` e route group `(store)` com `/explorar`, `/viagens`, `/viagens/[id]`, `/perfil`, `/favoritos`), com `_components/`, `data-access/` e `actions/` colocados por rota, layout raiz e `globals.css`.
- `src/components/` — Componentes compartilhados (`app-header.tsx`, `app-header-nav.tsx`, `app-header-mobile-menu.tsx`, `header-user-actions.tsx`, `mode-toggle.tsx`, `auth/`, `cart-sheet/`, `profile-sheet/`) e primitivos `shadcn/ui` em `src/components/ui/`.
- `src/services/` — Serviços de domínio compartilhados (`cart/`, `catalog/`, `favorites/` e `trips/`).
- `src/prisma/` — Contrato Prisma 8 (`contract.prisma`), artefatos emitidos, cliente singleton (`db.ts`) e seed do catálogo (`seed-catalog.ts`).
- `src/providers/` — Providers React (`auth.tsx` e `theme-provider.tsx`).
- `src/hooks/` — Hooks reutilizáveis (`use-google-auth.ts`, `use-mobile.ts`).
- `src/lib/` — Configuração de autenticação (`auth.ts`), adapter Prisma (`prisma-auth-adapter.ts`), helpers de sessão server-side (`get-authenticated-user.ts`), schemas/constantes de viagens (`trips/`), validações e utilitários.
- `migrations/` e `prisma.config.ts` — Migrations/snapshots e configuração do Prisma 8.

## Documentação

- [Visão geral do produto](./docs/project-overview.md) — O que está implementado hoje e escopo atual.
- [Arquitetura e decisões técnicas](./docs/architecture.md) — Stack, versões, estrutura de pastas e configurações.
