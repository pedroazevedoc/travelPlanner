# Architecture & Technical Decisions — `travel-planner`

> Last updated: 2026-12-01

## Stack

| Camada | Tecnologia | Versão (`package.json`) |
| --- | --- | --- |
| Framework | Next.js (App Router) | `16.4.6` |
| UI Runtime | React / React DOM | `19.3.0` |
| Linguagem | TypeScript | `^5` |
| Estilização | Tailwind CSS + `@tailwindcss/turbopack` | `4.3.3` |
| Animações CSS | `tw-animate-css` | `^1.4.0` |
| Design System | shadcn/ui (`base-nova`) + `@base-ui/react` | `^4.23.1` / `^1.9.0` |
| Ícones | `lucide-react` | `^1.85.0` |
| Variantes de classe | `class-variance-authority`, `cn` | `^0.7.1` / `^0.5.2` |
| Lint | ESLint + `eslint-config-next` | `^9` / `16.4.6` |

## Estrutura de diretórios

```text
travel-planner/
├── docs/                      # Documentação do projeto
├── public/                    # Arquivos estáticos
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   └── page.tsx       # Rota /dashboard (layout com sidebar-02)
│   │   ├── globals.css        # Tailwind v4 e tokens de tema (stone + emerald)
│   │   ├── layout.tsx         # RootLayout (pt-BR, Geist, TooltipProvider)
│   │   └── page.tsx           # Rota / (placeholder)
│   ├── components/
│   │   ├── ui/                # Primitivos do shadcn/ui (base-nova)
│   │   ├── app-sidebar.tsx    # Sidebar principal (client component)
│   │   ├── search-form.tsx    # Campo de busca da sidebar
│   │   └── version-switcher.tsx # Seletor de versão da sidebar
│   ├── hooks/
│   │   └── use-mobile.ts      # Detecção de viewport mobile
│   └── lib/
│       └── utils.ts           # Utilitários compartilhados
├── components.json            # Configuração do shadcn/ui
├── next.config.ts             # Configuração do Next.js e Turbopack
└── tsconfig.json              # Configuração TypeScript (alias @/* -> ./src/*)
```

## Configurações relevantes

### `next.config.ts`

- `cacheComponents: true` e `partialPrefetching: true` habilitados.
- `turbopack.rules` configurado com loader `@tailwindcss/turbopack` para `*.css`.
- `allowedDevOrigins: ['127.0.0.1']` e `experimental.agentFeedback: true`.

### `components.json` (shadcn/ui)

- Estilo `base-nova` com React Server Components (`rsc: true`) e TypeScript (`tsx: true`).
- Base de cores `stone` com CSS variables em `src/app/globals.css`.
- Biblioteca de ícones `lucide`.
- Aliases alinhados ao `tsconfig.json`: `@/components`, `@/components/ui`, `@/lib`, `@/hooks`.

## Camadas de dados, rotas e autenticação

- **Roteamento:** Next.js App Router em `src/app/`. Apenas `/` e `/dashboard` existem atualmente.
- **Banco de dados / ORM:** Nenhum configurado até o momento.
- **Autenticação / Middleware:** Nenhum fluxo de autenticação ou middleware implementado.

## Documentação relacionada

- [Visão geral do produto](./project-overview.md)
- [Guia de onboarding](../README.md)
