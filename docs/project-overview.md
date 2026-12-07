# Product Overview — Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-07

## O que é

**Planejador de Viagens** (`travel-planner`, v0.1.0) é uma aplicação web em Next.js voltada para o planejamento e organização de viagens.

O projeto conta com landing page, autenticação persistida com Google OAuth, páginas autenticadas de perfil e favoritos, carrinho persistido no MongoDB e modelagem inicial completa do domínio no Prisma 8.

## Estado atual implementado

### Rotas disponíveis

| Rota | Arquivo | Estado atual |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Landing page com cabeçalho (`HeroHeader`), hero animado (`HeroSection` com `motion`) e galeria 3D infinita de destinos (`DestinationsGallery`). |
| `/login` | `src/app/login/page.tsx` | Página de login com Google OAuth, `LoginSessionGate` via `<Suspense>` e redirecionamento seguro (`callbackUrl`). |
| `/dashboard` | `src/app/dashboard/page.tsx` | Layout base com barra lateral colapsável (`AppSidebar` baseada no bloco `sidebar-02` do shadcn/ui), cabeçalho (`AppHeader`) e blocos placeholder de conteúdo. |
| `/perfil` | `src/app/perfil/page.tsx` | Rota protegida exibindo dados da conta e formulário de edição de nome e moeda padrão (`defaultCurrency`) persistidos no MongoDB. |
| `/favoritos` | `src/app/favoritos/page.tsx` | Rota protegida com itens favoritados do usuário, sugestões de catálogo, toggle de favoritos e integração direta com o carrinho no MongoDB. |
| `/api/auth/[...nextauth]` | `src/app/api/auth/[...nextauth]/route.ts` | Endpoint do NextAuth com Google OAuth, adapter Prisma 8 e sessões persistidas em banco (`strategy: 'database'`). |

### Interface e idioma

- Idioma configurado em `pt-BR` no layout raiz (`src/app/layout.tsx`), envolvendo a aplicação com `AuthProvider`, `ThemeProvider`, `Toaster` e `TooltipProvider`.
- Fontes `Inter` e `JetBrains_Mono` carregadas via `next/font/google`.
- Tema visual em `src/app/globals.css` com base `stone`, acento `emerald` (shadcn/ui estilo `base-nova`) e suporte a tema claro/escuro via `next-themes`.
- Cabeçalho interno (`AppHeader` + `HeaderUserActions`) com `ProfileSheet`, `CartSheet` (carrinho persistido com streaming) e `ModeToggle`.
- Navegação da `AppSidebar` (`VersionSwitcher`, `SearchForm` e grupos colapsáveis) ainda utiliza dados de exemplo do template `sidebar-02`.

### Banco de dados e autenticação

- **Banco de dados:** Prisma 8 (`@prisma/orm-mongo`) conectado ao MongoDB com 11 coleções modeladas em `src/prisma/contract.prisma` (`User`, `Account`, `Session`, `VerificationToken`, `Trip`, `TripMember`, `ItineraryItem`, `Expense`, `ChecklistItem`, `Favorite`, `CartItem`), cliente singleton (`src/prisma/db.ts`) e migrations em `migrations/app/`.
- **Autenticação:** NextAuth v4 (`src/lib/auth.ts`) com `GoogleProvider`, adapter customizado (`createPrismaAuthAdapter`) e proteção server-side em rotas privadas (`/perfil` e `/favoritos`) via `requireAuthenticatedUser`.

## O que ainda não existe no código

- Telas e Server Actions de domínio para gestão de viagens (`Trip`), membros (`TripMember`), roteiros (`ItineraryItem`), despesas (`Expense`) e checklists (`ChecklistItem`).
- Conteúdo real e proteção de acesso dedicados na rota `/dashboard`.

## Documentação relacionada

- [Arquitetura e decisões técnicas](./architecture.md)
- [Guia de onboarding](../README.md)
