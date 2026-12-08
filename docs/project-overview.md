# Product Overview — Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-08

## O que é

**Planejador de Viagens** (`travel-planner`, v0.1.0) é uma aplicação web em Next.js voltada para descoberta, planejamento e organização de viagens.

O projeto conta com landing page, vitrine de exploração de catálogo (`/explorar`), autenticação persistida com Google OAuth, páginas autenticadas de perfil, favoritos e gestão completa de viagens (`/viagens` e `/viagens/[id]`), além de carrinho persistido no MongoDB integrado à criação de viagens.

## Estado atual implementado

### Rotas disponíveis

| Rota | Arquivo | Estado atual |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Landing page com cabeçalho (`HeroHeader`), hero animado (`HeroSection` com `motion`) e galeria 3D infinita de destinos (`DestinationsGallery`). |
| `/login` | `src/app/login/page.tsx` | Página de login com Google OAuth, `LoginSessionGate` via `<Suspense>` e redirecionamento seguro (`callbackUrl`). |
| `/explorar` | `src/app/(store)/explorar/page.tsx` | Vitrine do catálogo MongoDB com busca, filtros via URL, banner de oferta em destaque, Quick View (`OfferDetailsDialog`), toggle de favoritos e adição ao carrinho. |
| `/viagens` | `src/app/(store)/viagens/page.tsx` | Rota protegida com KPIs (`TripsStatsBar`), filtros via URL (`TripsToolbar`) e CRUD completo de viagens (`TripFormDialog`, `TripDeleteAlertDialog`). |
| `/viagens/[id]` | `src/app/(store)/viagens/[id]/page.tsx` | Rota protegida de detalhes da viagem com abas (`TripDetailTabs`) para gestão de roteiro (`ItineraryItem`), checklist (`ChecklistItem`) e despesas (`Expense`). |
| `/perfil` | `src/app/(store)/perfil/page.tsx` | Rota protegida exibindo dados da conta e formulário de edição de nome e moeda padrão (`defaultCurrency`) persistidos no MongoDB. |
| `/favoritos` | `src/app/(store)/favoritos/page.tsx` | Rota protegida com itens favoritados do usuário, sugestões do catálogo, toggle de favoritos e integração direta com o carrinho no MongoDB. |
| `/api/auth/[...nextauth]` | `src/app/api/auth/[...nextauth]/route.ts` | Endpoint do NextAuth com Google OAuth, adapter Prisma 8 e sessões persistidas em banco (`strategy: 'database'`). |

### Interface e idioma

- Idioma configurado em `pt-BR` no layout raiz (`src/app/layout.tsx`), envolvendo a aplicação com `AuthProvider`, `ThemeProvider`, `Toaster` e `TooltipProvider`.
- Fontes `Inter` e `JetBrains_Mono` carregadas via `next/font/google`.
- Tema visual em `src/app/globals.css` com base `stone`, acento `emerald` (shadcn/ui estilo `base-nova`) e suporte a tema claro/escuro via `next-themes`.
- Rotas da vitrine (`src/app/(store)/layout.tsx`) compartilham o `AppHeader` com navegação desktop (`AppHeaderNav`, incluindo atalho para "Minhas viagens"), menu mobile (`AppHeaderMobileMenu`) e ações do usuário (`HeaderUserActions`: `CartSheet` com streaming e checkout para criação de viagem em `/viagens/[id]`, `ProfileSheet` e `ModeToggle`).

### Banco de dados e autenticação

- **Banco de dados:** Prisma 8 (`@prisma/orm-mongo`) conectado ao MongoDB com 12 coleções modeladas em `src/prisma/contract.prisma` (`User`, `Account`, `Session`, `VerificationToken`, `Trip`, `TripMember`, `ItineraryItem`, `Expense`, `ChecklistItem`, `Favorite`, `CartItem`, `CatalogItem`), cliente singleton (`src/prisma/db.ts`), migrations em `migrations/app/` e seed do catálogo (`npm run db:seed`).
- **Autenticação:** NextAuth v4 (`src/lib/auth.ts`) com `GoogleProvider`, adapter customizado (`createPrismaAuthAdapter`) e proteção server-side em rotas privadas (`/viagens`, `/viagens/[id]`, `/perfil` e `/favoritos`) via `requireAuthenticatedUser`.

## O que ainda não existe no código

- Telas e Server Actions de gestão colaborativa de membros e convites (`TripMember`).
- Integração com pagamentos ou reservas externas.

## Documentação relacionada

- [Arquitetura e decisões técnicas](./architecture.md)
- [Guia de onboarding](../README.md)
