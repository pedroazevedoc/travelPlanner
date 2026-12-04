# Product Overview — Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-04

## O que é

**Planejador de Viagens** (`travel-planner`, v0.1.0) é uma aplicação web em Next.js voltada para o planejamento e organização de viagens.

O projeto encontra-se em estágio inicial, com a landing page, layout base do dashboard, fundação de banco de dados (Prisma 8 + MongoDB) e configuração inicial de autenticação (NextAuth + Google) já no código.

## Estado atual implementado

### Rotas disponíveis

| Rota | Arquivo | Estado atual |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Landing page com cabeçalho (`HeroHeader`), hero animado (`HeroSection` com `motion`) e galeria 3D infinita de destinos (`DestinationsGallery`). |
| `/dashboard` | `src/app/dashboard/page.tsx` | Layout base com barra lateral colapsável (`AppSidebar` baseada no bloco `sidebar-02` do shadcn/ui), cabeçalho (`AppHeader` com alternador de tema `ModeToggle`) e blocos placeholder de conteúdo. |
| `/api/auth/[...nextauth]` | `src/app/api/auth/[...nextauth]/route.ts` | Endpoint do NextAuth configurado com Google OAuth e estratégia de sessão JWT. |

### Interface e idioma

- Idioma configurado em `pt-BR` no layout raiz (`src/app/layout.tsx`), envolvendo a aplicação com `AuthProvider`, `ThemeProvider` e `TooltipProvider`.
- Fontes `Inter` e `JetBrains_Mono` carregadas via `next/font/google`.
- Tema visual configurado em `src/app/globals.css` com base `stone`, acento `emerald` (shadcn/ui estilo `base-nova`) e suporte a tema claro/escuro via `next-themes`.
- Componentes de navegação na sidebar (`VersionSwitcher`, `SearchForm` e grupos colapsáveis) ainda utilizam dados de exemplo do template `sidebar-02`.

### Banco de dados e autenticação

- **Banco de dados:** Prisma 8 (`@prisma/orm-mongo`) conectado ao MongoDB, com contrato inicial (`User` e `Post` em `src/prisma/contract.prisma`), cliente singleton (`src/prisma/db.ts`) e primeira migration registrada em `migrations/`.
- **Autenticação:** NextAuth v4 configurado em `src/lib/auth.ts` com Google Provider e sessão JWT (`session.user.id` preenchido via callback).

## O que ainda não existe no código

- Funcionalidades de domínio (criação e gestão de viagens, roteiros, hospedagens, despesas) e modelos de domínio no contrato Prisma.
- Middleware ou proteção de rotas privadas (ex.: restringir `/dashboard` a usuários autenticados).
- Fluxo de persistência de usuários autenticados no banco de dados.

## Documentação relacionada

- [Arquitetura e decisões técnicas](./architecture.md)
- [Guia de onboarding](../README.md)
