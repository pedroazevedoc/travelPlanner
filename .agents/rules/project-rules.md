---
trigger: always_on
---

# Project Rules — `travel-planner`

> For full stack versions and architecture details, see `docs/architecture.md` and `package.json`.

## Stack Constraints

- **Framework:** Next.js 16 (App Router under `src/app/`) with React 19 and strict TypeScript (`@/*` alias -> `./src/*`).
- **UI & Styling:** Tailwind CSS v4 (`src/app/globals.css`), `shadcn/ui` (`base-nova` style) built on **`@base-ui/react`** — **do not** use Radix UI primitives or Radix-only props (e.g., `asChild`; use Base UI's `render` prop). Use `lucide-react` for icons and `next-themes` (`src/provider/theme-provider.tsx`) for theming.
- **Language:** User-facing copy, labels, and metadata must be in **Brazilian Portuguese (`pt-BR`)**.

## Directory Structure

Keep code modular under `src/`:

- `src/app/` — App Router routes, layouts, and `globals.css`.
- `src/components/` — Truly shared/global components (`src/components/ui/` for shadcn primitives).
- `src/hooks/` — Reusable custom hooks.
- `src/lib/` — Shared utilities and helpers.
- `src/provider/` — React context providers (e.g., `theme-provider.tsx`).
- `src/services/` — External integrations or shared domain services (when needed).

### Route-Level Colocation & DAL

Colocate route-specific components, data access, and server actions inside the route folder:

```text
src/app/<route>/
  _components/   # Route-only UI components (always prefix with _)
  data-access/   # Data Access Layer (DAL) queries for this route
  actions/       # Server Actions for this route
  page.tsx
```

## Component Placement

1. **Route-level components:** Always check if a `_components/` folder exists in the current route. If a component is only used in that route, place it in `<route>/_components/`.
2. **Global components:** Only add components to `src/components/` when they are clearly reused across multiple routes. If in doubt, ask before placing a component globally.
3. **Imports:** Review import paths whenever moving or extracting components.

## Server vs. Client Components

- **Default to Server Components** (no `"use client"`).
- Add `"use client"` **only when strictly necessary**: React state/effects, event listeners, browser APIs, or client-only libraries.
- Prefer URL search/query parameters for shareable filters and server-driven state.
- Use `next/dynamic` for heavy client-only components to keep initial bundles lean.

## Separation of Concerns

- Do not mix data fetching or business logic directly inside presentational UI components.
- Keep components small, focused on a single responsibility, and composed cleanly rather than monolithic.
- Avoid excessive prop drilling by using composition, custom hooks, or context where appropriate.

## TypeScript & Naming Conventions

- Define strict types for props, state, actions, and responses; avoid `any`.
- **Event handlers:** prefix with `handle` (`handleClick`, `handleSubmit`).
- **Booleans:** prefix with auxiliary verbs (`isLoading`, `hasError`, `canSubmit`).
- **Custom hooks:** prefix with `use` (`useMobile`, `useTrips`).
- **Descriptive names:** prefer full words over abbreviations, except `err`, `req`, `res`, `props`, and `ref`.
- Avoid inline styles; use Tailwind CSS utilities and CSS variables from `src/app/globals.css`.

## Security Basics

- Store secrets and environment-specific config in `.env` files; never expose sensitive keys to client components (`NEXT_PUBLIC_*` only for safe public values).
- Always validate and sanitize external/user inputs on the server boundary.