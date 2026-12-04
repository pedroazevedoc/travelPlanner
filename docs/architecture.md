# Architecture & Technical Decisions — `travel-planner`

> Last updated: 2026-12-04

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
├── migrations/                     # Snapshots e refs de migrations do Prisma 8
├── public/                         # Arquivos estáticos
├── src/
│   ├── @types/
│   │   └── next-auth.d.ts          # Extensão de tipos da sessão NextAuth
│   ├── app/
│   │   ├── _components/            # Componentes da landing page (hero e galeria 3D)
│   │   ├── api/auth/[...nextauth]/
│   │   │   └── route.ts            # Handler GET/POST do NextAuth
│   │   ├── dashboard/
│   │   │   └── page.tsx            # Rota /dashboard (sidebar-02 + AppHeader)
│   │   ├── globals.css             # Tailwind v4 e tokens de tema (stone + emerald)
│   │   ├── layout.tsx              # RootLayout (pt-BR, Inter/JetBrains_Mono, providers)
│   │   └── page.tsx                # Rota / (landing page)
│   ├── components/
│   │   ├── ui/                     # Primitivos do shadcn/ui (base-nova)
│   │   ├── app-header.tsx          # Cabeçalho do dashboard (Breadcrumb + ModeToggle)
│   │   ├── app-sidebar.tsx         # Sidebar principal (client component)
│   │   ├── mode-toggle.tsx         # Alternador de tema claro/escuro
│   │   ├── search-form.tsx         # Campo de busca da sidebar
│   │   └── version-switcher.tsx    # Seletor de versão da sidebar
│   ├── hooks/
│   │   └── use-mobile.ts           # Detecção de viewport mobile
│   ├── lib/
│   │   ├── auth.ts                 # Configuração authOptions do NextAuth
│   │   └── utils.ts                # Utilitários compartilhados
│   ├── prisma/
│   │   ├── contract.prisma         # Definição do contrato/modelos MongoDB
│   │   ├── contract.json / .d.ts   # Artefatos emitidos por `prisma contract emit`
│   │   └── db.ts                   # Cliente singleton `@prisma/orm-mongo/runtime`
│   └── providers/
│       ├── auth.tsx                # SessionProvider (NextAuth)
│       └── theme-provider.tsx      # ThemeProvider (next-themes)
├── .env.example                    # Modelo de variáveis de ambiente
├── components.json                 # Configuração do shadcn/ui
├── next.config.ts                  # Configuração do Next.js, imagens e Turbopack
├── prisma.config.ts                # Configuração do Prisma 8 e skills de agentes
└── tsconfig.json                   # Configuração TypeScript (alias @/* -> ./src/*)
```

## Configurações relevantes

### `next.config.ts`

- `cacheComponents: true` e `partialPrefetching: true` habilitados.
- `images.remotePatterns` libera `https://images.unsplash.com` para imagens da galeria.
- `turbopack.rules` configurado com loader `@tailwindcss/turbopack` para `*.css`.
- `allowedDevOrigins: ['127.0.0.1']` e `experimental.agentFeedback: true`.

### `prisma.config.ts`

- Usa `definePrismaConfig` com `ormConfig` de `@prisma/orm-mongo/config`, apontando o contrato para `./src/prisma/contract.prisma` e a conexão para `process.env['DATABASE_URL']`.
- `skills.agents: ['agents']` restringe a sincronização de skills do Prisma ao diretório `.agents/skills`.

### `components.json` (shadcn/ui)

- Estilo `base-nova` com React Server Components (`rsc: true`) e TypeScript (`tsx: true`).
- Base de cores `stone` com CSS variables em `src/app/globals.css`.
- Biblioteca de ícones `lucide`.
- Aliases alinhados ao `tsconfig.json`: `@/components`, `@/components/ui`, `@/lib`, `@/hooks`.

## Camadas de dados, rotas e autenticação

- **Roteamento:** Next.js App Router em `src/app/` com `/`, `/dashboard` e `/api/auth/[...nextauth]`.
- **Banco de dados / ORM:** Prisma 8 para MongoDB (`@prisma/orm-mongo`). O contrato em `src/prisma/contract.prisma` define inicialmente os modelos de exemplo `User` (`users`) e `Post` (`posts`), compilados via `npm run contract:emit` para `contract.json` e `contract.d.ts`. O cliente `db` em `src/prisma/db.ts` usa padrão singleton em `globalThis` fora de produção.
- **Autenticação:** NextAuth v4 (`src/lib/auth.ts`) com `GoogleProvider`, estratégia `jwt` e validação de variáveis obrigatórias (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`). A sessão é exposta via `AuthProvider` no `RootLayout`. Ainda não há middleware de proteção de rotas nem adapter de banco.

## Documentação relacionada

- [Visão geral do produto](./project-overview.md)
- [Guia de onboarding](../README.md)
