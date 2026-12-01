# Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-01

Aplicação web construída com Next.js, React, TypeScript, Tailwind CSS e shadcn/ui para planejamento e organização de viagens.

## Pré-requisitos

- Node.js 20+
- npm

## Primeiros passos

Instale as dependências e inicie o servidor de desenvolvimento:

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) (página inicial) ou [http://localhost:3000/dashboard](http://localhost:3000/dashboard) (layout com sidebar).

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento (`next dev`) |
| `npm run build` | Gera o build de produção (`next build`) |
| `npm run start` | Inicia o servidor em modo produção (`next start`) |
| `npm run lint` | Executa a verificação de lint (`eslint`) |

## Estrutura principal

- `src/app/` — Rotas do App Router (`/` e `/dashboard`), layout raiz e estilos globais (`globals.css`).
- `src/components/` — Componentes da aplicação (`app-sidebar.tsx`, `search-form.tsx`, `version-switcher.tsx`) e primitivos `shadcn/ui` em `src/components/ui/`.
- `src/hooks/` — Hooks reutilizáveis (`use-mobile.ts`).
- `src/lib/` — Utilitários (`utils.ts`).

## Documentação

- [Visão geral do produto](./docs/project-overview.md) — O que está implementado hoje e escopo atual.
- [Arquitetura e decisões técnicas](./docs/architecture.md) — Stack, versões, estrutura de pastas e configurações.
