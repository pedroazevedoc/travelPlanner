# Architecture & Technical Decisions — `travel-planner`

> Last updated: 2026-12-07

## Stack

| Camada | Tecnologia | Versão (`package.json`) |
| --- | --- | --- |
| Framework | Next.js (App Router) | `16.4.6` |
| UI Runtime | React / React DOM | `19.3.0` |
| Linguagem | TypeScript | `^5` |
| Estilização | Tailwind CSS + `@tailwindcss/turbopack` | `4.3.3` |
| Animações | `motion` + `tw-animate-css` | `^14.14.0` / `^1.4.0` |
| Design System | shadcn/ui (`base-nova`) + `@base-ui/react` | `^4.23.1` / `^1.9.0` |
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
│   │   ├── _components/            # Componentes da landing page (hero e galeria 3D)
│   │   ├── api/auth/[...nextauth]/
│   │   │   └── route.ts            # Handler GET/POST do NextAuth
│   │   ├── dashboard/page.tsx      # Rota /dashboard (sidebar-02 + AppHeader)
│   │   ├── favoritos/              # Rota /favoritos (_components, data-access, actions)
│   │   ├── login/                  # Rota /login (_components com LoginSessionGate)
│   │   ├── perfil/                 # Rota /perfil (_components, data-access, actions)
│   │   ├── globals.css             # Tailwind v4 e tokens de tema (stone + emerald)
│   │   ├── layout.tsx              # RootLayout (pt-BR, Inter/JetBrains_Mono, providers, Toaster)
│   │   └── page.tsx                # Rota / (landing page)
│   ├── components/
│   │   ├── ui/                     # Primitivos do shadcn/ui (base-nova)
│   │   ├── auth/                   # Botão e ícone de login com Google
│   │   ├── cart-sheet/             # Sheet do carrinho de viagem e estado cliente
│   │   ├── profile-sheet/          # Sheet de perfil (autenticado e visitante)
│   │   ├── app-header.tsx          # Cabeçalho interno (Breadcrumb + HeaderUserActions)
│   │   ├── app-sidebar.tsx         # Sidebar principal (client component)
│   │   ├── header-user-actions.tsx # Ações da header (CartSheet, ProfileSheet, ModeToggle)
│   │   ├── mode-toggle.tsx         # Alternador de tema claro/escuro
│   │   ├── search-form.tsx         # Campo de busca da sidebar
│   │   └── version-switcher.tsx    # Seletor de versão da sidebar
│   ├── hooks/
│   │   ├── use-google-auth.ts      # Hook de login/logout com Google via NextAuth
│   │   └── use-mobile.ts           # Detecção de viewport mobile
│   ├── lib/
│   │   ├── auth.ts                 # Configuração authOptions do NextAuth
│   │   ├── auth-redirect.ts        # Sanitização de callbackUrl
│   │   ├── formatters.ts           # Formatação de moeda/valores
│   │   ├── get-authenticated-user.ts # Helpers de sessão server-side (`await io()`)
│   │   ├── prisma-auth-adapter.ts  # Adapter NextAuth customizado para Prisma 8 MongoDB
│   │   ├── travel-item-validation.ts # Validação de itens de viagem (favoritos/carrinho)
│   │   └── utils.ts                # Utilitários compartilhados
│   ├── prisma/
│   │   ├── contract.prisma         # Contrato/modelos MongoDB (11 coleções)
│   │   ├── contract.json / .d.ts   # Artefatos emitidos por `prisma contract emit`
│   │   └── db.ts                   # Cliente singleton `@prisma/orm-mongo/runtime`
│   ├── providers/
│   │   ├── auth.tsx                # SessionProvider (NextAuth)
│   │   └── theme-provider.tsx      # ThemeProvider (next-themes)
│   └── services/
│       └── cart/                   # DAL (`cart-dal.ts`) e Server Actions (`cart-actions.ts`)
├── .env.example                    # Modelo de variáveis de ambiente
├── components.json                 # Configuração do shadcn/ui
├── next.config.ts                  # Configuração do Next.js, imagens e Turbopack
├── prisma.config.ts                # Configuração do Prisma 8 e skills de agentes
└── tsconfig.json                   # Configuração TypeScript (alias @/* -> ./src/*)
```

## Configurações relevantes

### `next.config.ts`

- `serverExternalPackages` externaliza pacotes do Prisma 8 (`@prisma/orm-mongo`, `@prisma/orm-family-mongo`, `@prisma/orm-target-mongo`, `@prisma/orm-framework`) e `mongodb` / `mongodb-connection-string-url`.
- `cacheComponents: true` e `partialPrefetching: true` habilitados.
- `images.remotePatterns` libera `https://images.unsplash.com` (galeria) e `https://lh3.googleusercontent.com` (avatares do Google).
- `turbopack.rules` configurado com loader `@tailwindcss/turbopack` para `*.css`.
- `allowedDevOrigins: ['127.0.0.1']` e `experimental.agentFeedback: true`.

### `prisma.config.ts`

- Usa `definePrismaConfig` com `ormConfig` de `@prisma/orm-mongo/config`, apontando o contrato para `./src/prisma/contract.prisma` e a conexão para `process.env['DATABASE_URL']`.
- `skills.agents: ['agents']` restringe a sincronização de skills do Prisma ao diretório `.agents/skills`.

### `components.json` (shadcn/ui)

- Estilo `base-nova` com React Server Components (`rsc: true`) e TypeScript (`tsx: true`).
- Base de cores `stone` com CSS variables em `src/app/globals.css`, ícones `lucide` e aliases alinhados ao `tsconfig.json`.

## Camadas de dados, rotas e autenticação

- **Roteamento e colocation:** Next.js App Router em `src/app/` com `/`, `/login`, `/dashboard`, `/perfil`, `/favoritos` e `/api/auth/[...nextauth]`. Rotas com persistência colocam UI, DAL e Server Actions em `_components/`, `data-access/` e `actions/`; o carrinho compartilhado fica em `src/services/cart/`.
- **Banco de dados / ORM:** Prisma 8 para MongoDB (`@prisma/orm-mongo`). O contrato em `src/prisma/contract.prisma` define 11 coleções — autenticação (`User`, `Account`, `Session`, `VerificationToken`) e domínio (`Trip`, `TripMember`, `ItineraryItem`, `Expense`, `ChecklistItem`, `Favorite`, `CartItem`) — compiladas via `npm run contract:emit` e versionadas em `migrations/app/` (`baseline`, `initial_travel_planner_schema`, `add_favorites_and_cart_items`). O cliente `db` (`src/prisma/db.ts`) usa singleton em `globalThis` fora de produção.
- **Autenticação e isolamento de prerender:** NextAuth v4 (`src/lib/auth.ts`) com `GoogleProvider`, `strategy: 'database'`, página customizada `/login` e adapter `createPrismaAuthAdapter(db)` (`src/lib/prisma-auth-adapter.ts`). Leituras de sessão no servidor passam por `getAuthenticatedUser` e `requireAuthenticatedUser` (`src/lib/get-authenticated-user.ts`), que chamam `await io()` (`next/cache`) + `cache()` do React para isolar o acesso ao Prisma 8 do prerender com `cacheComponents` e `partialPrefetching`.

## Documentação relacionada

- [Visão geral do produto](./project-overview.md)
- [Guia de onboarding](../README.md)
