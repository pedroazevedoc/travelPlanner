# Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-08

Aplicação web construída com Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Prisma 8 (MongoDB) e NextAuth para descoberta, planejamento e organização de viagens.

## Pré-requisitos

- Node.js 20+
- npm
- MongoDB >= 8.0 (local ou via Docker, ex.: `docker run mongo:8`)

## Primeiros passos

1. Instale as dependências:

```bash
npm install
```

2. Copie o arquivo de variáveis de ambiente e preencha os valores reais:

```bash
cp .env.example .env
```

Variáveis esperadas no `.env`:

- `DATABASE_URL` — string de conexão do MongoDB (`mongodb://...`)
- `NODE_ENV` — ambiente (`development`)
- `NEXTAUTH_SECRET` — segredo usado pelo NextAuth
- `NEXTAUTH_URL` — URL base da aplicação (ex.: `http://localhost:3000`)
- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` — credenciais OAuth do Google

3. (Opcional) Popule o catálogo inicial de destinos e ofertas no MongoDB:

```bash
npm run db:seed
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Rotas disponíveis em desenvolvimento:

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
