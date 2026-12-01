# Product Overview — Planejador de Viagens (`travel-planner`)

> Last updated: 2026-12-01

## O que é

**Planejador de Viagens** (`travel-planner`, v0.1.0) é uma aplicação web em Next.js voltada para o planejamento e organização de viagens.

O projeto encontra-se em estágio inicial de estruturação da interface e fundação técnica.

## Estado atual implementado

### Rotas disponíveis

| Rota | Arquivo | Estado atual |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Página inicial vazia (`<main></main>`) aguardando implementação. |
| `/dashboard` | `src/app/dashboard/page.tsx` | Layout base com barra lateral colapsável (`AppSidebar` baseada no bloco `sidebar-02` do shadcn/ui), cabeçalho com `Breadcrumb` e blocos placeholder de conteúdo. |

### Interface e idioma

- Idioma configurado em `pt-BR` no layout raiz (`src/app/layout.tsx`).
- Fontes `Geist` e `Geist_Mono` carregadas via `next/font/google`.
- Tema visual configurado em `src/app/globals.css` com base `stone` e acento `emerald` (shadcn/ui estilo `base-nova`).
- Componentes de navegação na sidebar (`VersionSwitcher`, `SearchForm` e grupos colapsáveis) ainda utilizam dados de exemplo do template `sidebar-02`.

## O que ainda não existe no código

- Funcionalidades de domínio (criação de viagens, roteiros, hospedagens, despesas).
- Camada de persistência / banco de dados.
- Autenticação, autorização ou middleware de controle de acesso.

## Documentação relacionada

- [Arquitetura e decisões técnicas](./architecture.md)
- [Guia de onboarding](../README.md)
