# Architecture & Technical Decisions — `travel-planner`

> Last updated: 2026-12-08

## Stack

| Camada | Tecnologia | Versão (`package.json`) |
| --- | --- | --- |
| Framework | Next.js (App Router) | `16.4.6` |
| UI Runtime | React / React DOM | `19.3.0` |
| Linguagem | TypeScript | `^5` |
| Estilização | Tailwind CSS + `@tailwindcss/turbopack` | `4.3.3` |
| Animações | `motion` + `tw-animate-css` | `^14.14.0` / `^1.4.0` |
| Design System | shadcn/ui (`base-nova`) + `@base-ui/react` | `^4.23.1` / `^1.9.0` |
| Formulários e validação | `react-hook-form`, `@hookform/resolvers`, `zod` | `^7.93.0` / `^7.0.12` / `^4.6.7` |
| Temas | `next-themes` | `^0.4.6` |
| Ícones | `lucide-react` | `^1.85.0` |
| Variantes de classe | `class-variance-authority`, `cn` | `^0.7.1` / `^0.5.2` |
| Banco de dados / ORM | MongoDB (`mongodb`) + Prisma 8 (`prisma`, `@prisma/orm-mongo`) | `^7.9.1` / `^8.0.0-rc.39` / `^8.0.0-rc.28` |
| Autenticação | NextAuth (`next-auth`) | `^4.24.15` |
| Ambiente / Polyfills | `dotenv`, `temporal-polyfill` | `^18.0.10` / `^1.0.9` |
| Lint | ESLint + `eslint-config-next` | `^9` / `16.4.6` |

## Estrutura de diretórios

```text
travel-planner/
├── docs/                           # Documentação do projeto
├── migrations/                     # Migrations (`app/`) e snapshots do Prisma 8
├── public/                         # Arquivos estáticos
├── src/
│   ├── @types/
│   │   └── next-auth.d.ts          # Extensão de tipos da sessão NextAuth
│   ├── app/
│   │   ├── (store)/                # Route group com StoreLayout + AppHeader
│   │   │   ├── explorar/           # Rota /explorar (vitrine, filtros URL, Quick View)
│   │   │   ├── favoritos/          # Rota /favoritos (_components, data-access, actions)
│   │   │   ├── perfil/             # Rota /perfil (_components, data-access, actions)
│   │   │   ├── viagens/            # Rota /viagens (KPIs, filtros, CRUD) e [id]/ (roteiro, checklist, despesas)
│   │   │   └── layout.tsx          # Layout compartilhado da vitrine
│   │   ├── _components/            # Componentes da landing page (hero e galeria 3D)
│   │   ├── api/auth/[...nextauth]/
│   │   │   └── route.ts            # Handler GET/POST do NextAuth
│   │   ├── login/                  # Rota /login (_components com LoginSessionGate)
│   │   ├── globals.css             # Tailwind v4 e tokens de tema (stone + emerald)
│   │   ├── layout.tsx              # RootLayout (pt-BR, Inter/JetBrains_Mono, providers, Toaster)
│   │   └── page.tsx                # Rota / (landing page)
│   ├── components/
│   │   ├── ui/                     # Primitivos do shadcn/ui (base-nova)
│   │   ├── auth/                   # Botão e ícone de login com Google
│   │   ├── cart-sheet/             # Sheet do carrinho, estado cliente e CheckoutTripDialog
│   │   ├── profile-sheet/          # Sheet de perfil (autenticado e visitante)
│   │   ├── app-header.tsx          # Cabeçalho da vitrine (logo, nav, mobile menu, user actions)
│   │   ├── app-header-nav.tsx      # Navegação desktop da header (`app-header-nav-items.ts`)
│   │   ├── app-header-mobile-menu.tsx # Menu mobile da header
│   │   ├── header-user-actions.tsx # Ações da header (CartSheet, ProfileSheet, ModeToggle)
│   │   └── mode-toggle.tsx         # Alternador de tema claro/escuro
│   ├── hooks/
│   │   ├── use-google-auth.ts      # Hook de login/logout com Google via NextAuth
│   │   └── use-mobile.ts           # Detecção de viewport mobile
│   ├── lib/
│   │   ├── trips/                  # Constantes (`trip-constants.ts`) e schemas Zod (`trip-schemas.ts`)
│   │   ├── auth.ts                 # Configuração authOptions do NextAuth
│   │   ├── auth-redirect.ts        # Sanitização de callbackUrl
│   │   ├── formatters.ts           # Formatação de moeda, valores e datas
│   │   ├── get-authenticated-user.ts # Helpers de sessão server-side (`await io()`)
│   │   ├── prisma-auth-adapter.ts  # Adapter NextAuth customizado para Prisma 8 MongoDB
│   │   ├── travel-item-validation.ts # Validação de itens de viagem (favoritos/carrinho)
│   │   └── utils.ts                # Utilitários compartilhados
│   ├── prisma/
│   │   ├── contract.prisma         # Contrato/modelos MongoDB (12 coleções)
│   │   ├── contract.json / .d.ts   # Artefatos emitidos por `prisma contract emit`
│   │   ├── db.ts                   # Cliente singleton `@prisma/orm-mongo/runtime`
│   │   ├── seed-catalog.ts         # Script de seed do catálogo (`npm run db:seed`)
│   │   └── catalog-seed-data.json  # Dados iniciais de `catalog_items`
│   ├── providers/
│   │   ├── auth.tsx                # SessionProvider (NextAuth)
│   │   └── theme-provider.tsx      # ThemeProvider (next-themes)
│   └── services/
│       ├── cart/                   # DAL (`cart-dal.ts`) e Server Actions (`cart-actions.ts`)
│       ├── catalog/                # DAL do catálogo (`catalog-dal.ts`)
│       ├── favorites/              # Server Action compartilhada (`toggle-favorite-action.ts`)
│       └── trips/                  # Criação de viagem via carrinho (`create-trip-from-cart-action.ts`)
├── .dockerignore                   # Exclusões de contexto do build Docker
├── .env.example                    # Modelo de variáveis de ambiente
├── Dockerfile                      # Build multi-stage (dev + runner standalone)
├── Makefile                        # Atalhos para Docker, Prisma 8 e qualidade
├── compose.yaml                    # Orquestração dev (app + mongo:8 opcional)
├── components.json                 # Configuração do shadcn/ui
├── next.config.ts                  # Configuração do Next.js, imagens e Turbopack
├── prisma.config.ts                # Configuração do Prisma 8 e skills de agentes
└── tsconfig.json                   # Configuração TypeScript (alias @/* -> ./src/*)
```

## Configurações relevantes

### `next.config.ts`

- `output: "standalone"` habilitado para empacotamento mínimo na imagem Docker de produção (`runner`).
- `serverExternalPackages` externaliza pacotes do Prisma 8 (`@prisma/orm-mongo`, `@prisma/orm-family-mongo`, `@prisma/orm-target-mongo`, `@prisma/orm-framework`) e `mongodb` / `mongodb-connection-string-url`.
- `cacheComponents: true` e `partialPrefetching: true` habilitados.
- `images.remotePatterns` libera `https://images.unsplash.com` (galeria/catálogo) e `https://lh3.googleusercontent.com` (avatares do Google).
- `turbopack.rules` configurado com loader `@tailwindcss/turbopack` para `*.css`.
- `allowedDevOrigins: ['127.0.0.1']` e `experimental.agentFeedback: true`.

### Containerização (`Dockerfile`, `compose.yaml` e `Makefile`)

- `Dockerfile` multi-stage sobre `node:24-slim` com estágios `deps` (cache BuildKit), `dev` (hot reload com Turbopack como usuário `node`), `builder` (`contract:emit` + `next build`) e `runner` (runtime mínimo com `.next/standalone` como usuário não-root `nextjs`).
- `compose.yaml` executa o serviço `app` com volumes isolados para `node_modules` e `.next`, healthcheck HTTP e serviço opcional `mongo:8` sob `--profile local-db` inicializado em replica set `rs0` (requisito do Prisma 8 para transações/change streams).
- `Makefile` padroniza comandos de container (`make up`, `up-local-db`, `db-init`, `db-seed`, `check`, `build-prod`) e atalhos locais (`dev-local`, `lint-local`, `typecheck-local`).

### `prisma.config.ts`

- Usa `definePrismaConfig` com `ormConfig` de `@prisma/orm-mongo/config`, apontando o contrato para `./src/prisma/contract.prisma` e a conexão para `process.env['DATABASE_URL']`.
- `skills.agents: ['agents']` restringe a sincronização de skills do Prisma ao diretório `.agents/skills`.

### `components.json` (shadcn/ui)

- Estilo `base-nova` com React Server Components (`rsc: true`) e TypeScript (`tsx: true`).
- Base de cores `stone` com CSS variables em `src/app/globals.css`, ícones `lucide` e aliases alinhados ao `tsconfig.json`.

## Camadas de dados, rotas e autenticação

- **Roteamento e colocation:** Next.js App Router em `src/app/` com `/`, `/login`, `/api/auth/[...nextauth]` e o route group `(store)` (`/explorar`, `/viagens`, `/viagens/[id]`, `/perfil`, `/favoritos`) compartilhando `AppHeader` (com navegação via `usePathname` envolvida em `<Suspense>`). Rotas com persistência colocam UI, DAL e Server Actions em `_components/`, `data-access/` e `actions/`; serviços compartilhados ficam em `src/services/` (`cart/`, `catalog/`, `favorites/`, `trips/`).
- **Validação e formulários:** Schemas `zod` em `src/lib/trips/trip-schemas.ts` integrados a `react-hook-form` (`@hookform/resolvers`) nos diálogos de viagem, roteiro, despesas e checkout do carrinho, e reutilizados na validação server-side das Server Actions.
- **Banco de dados / ORM:** Prisma 8 para MongoDB (`@prisma/orm-mongo`). O contrato em `src/prisma/contract.prisma` define 12 coleções — autenticação (`User`, `Account`, `Session`, `VerificationToken`) e domínio (`Trip`, `TripMember`, `ItineraryItem`, `Expense`, `ChecklistItem`, `Favorite`, `CartItem`, `CatalogItem`) — compiladas via `npm run contract:emit` e versionadas em `migrations/app/` (`baseline`, `initial_travel_planner_schema`, `add_favorites_and_cart_items`, `add_catalog_items`). O catálogo pode ser populado via `npm run db:seed`. O cliente `db` (`src/prisma/db.ts`) usa singleton em `globalThis` fora de produção.
- **Autenticação e isolamento de prerender:** NextAuth v4 (`src/lib/auth.ts`) com `GoogleProvider`, `strategy: 'database'`, página customizada `/login` e adapter `createPrismaAuthAdapter(db)` (`src/lib/prisma-auth-adapter.ts`). Leituras de sessão no servidor passam por `getAuthenticatedUser` e `requireAuthenticatedUser` (`src/lib/get-authenticated-user.ts`), que chamam `await io()` (`next/cache`) + `cache()` do React para isolar o acesso ao Prisma 8 do prerender com `cacheComponents` e `partialPrefetching`.

## Documentação relacionada

- [Visão geral do produto](./project-overview.md)
- [Guia de onboarding](../README.md)
