# Product Overview — Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-07

## O que é

**Planejador de Viagens** (`travel-planner`, v0.1.0) é uma aplicação web em Next.js voltada para descoberta, planejamento e organização de viagens.

O projeto conta com landing page, vitrine de exploração de catálogo (`/explorar`), autenticação persistida com Google OAuth, páginas autenticadas de perfil e favoritos, carrinho persistido no MongoDB e modelagem do domínio no Prisma 8.

## Estado atual implementado

### Rotas disponíveis

| Rota | Arquivo | Estado atual |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Landing page com cabeçalho (`HeroHeader`), hero animado (`HeroSection` com `motion`) e galeria 3D infinita de destinos (`DestinationsGallery`). |
| `/login` | `src/app/login/page.tsx` | Página de login com Google OAuth, `LoginSessionGate` via `<Suspense>` e redirecionamento seguro (`callbackUrl`). |
| `/explorar` | `src/app/(store)/explorar/page.tsx` | Vitrine do catálogo MongoDB com busca, filtros via URL, banner de oferta em destaque, Quick View (`OfferDetailsDialog`), toggle de favoritos e adição ao carrinho. |
| `/perfil` | `src/app/(store)/perfil/page.tsx` | Rota protegida exibindo dados da conta e formulário de edição de nome e moeda padrão (`defaultCurrency`) persistidos no MongoDB. |
| `/favoritos` | `src/app/(store)/favoritos/page.tsx` | Rota protegida com itens favoritados do usuário, sugestões do catálogo, toggle de favoritos e integração direta com o carrinho no MongoDB. |
| `/api/auth/[...nextauth]` | `src/app/api/auth/[...nextauth]/route.ts` | Endpoint do NextAuth com Google OAuth, adapter Prisma 8 e sessões persistidas em banco (`strategy: 'database'`). |

### Interface e idioma

- Idioma configurado em `pt-BR` no layout raiz (`src/app/layout.tsx`), envolvendo a aplicação com `AuthProvider`, `ThemeProvider`, `Toaster` e `TooltipProvider`.
- Fontes `Inter` e `JetBrains_Mono` carregadas via `next/font/google`.
- Tema visual em `src/app/globals.css` com base `stone`, acento `emerald` (shadcn/ui estilo `base-nova`) e suporte a tema claro/escuro via `next-themes`.
- Rotas da vitrine (`src/app/(store)/layout.tsx`) compartilham o `AppHeader` com navegação desktop (`AppHeaderNav`), menu mobile (`AppHeaderMobileMenu`) e ações do usuário (`HeaderUserActions`: `CartSheet` com streaming, `ProfileSheet` e `ModeToggle`).

### Banco de dados e autenticação

- **Banco de dados:** Prisma 8 (`@prisma/orm-mongo`) conectado ao MongoDB com 12 coleções modeladas em `src/prisma/contract.prisma` (`User`, `Account`, `Session`, `VerificationToken`, `Trip`, `TripMember`, `ItineraryItem`, `Expense`, `ChecklistItem`, `Favorite`, `CartItem`, `CatalogItem`), cliente singleton (`src/prisma/db.ts`), migrations em `migrations/app/` e seed do catálogo (`npm run db:seed`).
- **Autenticação:** NextAuth v4 (`src/lib/auth.ts`) com `GoogleProvider`, adapter customizado (`createPrismaAuthAdapter`) e proteção server-side em rotas privadas (`/perfil` e `/favoritos`) via `requireAuthenticatedUser`.

## O que ainda não existe no código

- Telas e Server Actions de domínio para gestão de viagens (`Trip`), membros (`TripMember`), roteiros (`ItineraryItem`), despesas (`Expense`) e checklists (`ChecklistItem`).
- Fluxo de checkout/fechamento de reserva a partir do carrinho.

## Documentação relacionada

- [Arquitetura e decisões técnicas](./architecture.md)
- [Guia de onboarding](../README.md)
