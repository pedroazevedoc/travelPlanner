# Prompt — Landing Page / Hero do Planejador de Viagens com Galeria 3D Infinita

Implemente a landing page inicial do **Planejador de Viagens (`travel-planner`)** na rota `/` (`src/app/page.tsx`), apresentando o produto com um cabeçalho limpo, uma seção hero centralizada e uma galeria infinita de cartões grandes com **pontos turísticos, cidades e paisagens inspiradoras**, inclinada em perspectiva 3D e animada continuamente em cinco colunas alternadas.

Respeite integralmente a arquitetura e as regras do projeto atual:

- **Stack:** Next.js 16 (App Router), React 19, TypeScript estrito (`@/*` → `./src/*`).
- **Estilização e UI:** Tailwind CSS v4 (`src/app/globals.css`), `shadcn/ui` (estilo `base-nova` sobre `@base-ui/react` — **nunca** usar `asChild`, sempre usar `render`), `lucide-react` para ícones e `next-themes` (`ModeToggle` já existente em `@/components/mode-toggle`).
- **Idioma:** Todo texto visível ao usuário, rótulos, `aria-label` e `alt` devem estar em **Português do Brasil (`pt-BR`)**.
- **Server Components por padrão:** `src/app/page.tsx` deve permanecer como Server Component. Adicione `"use client"` apenas nos componentes que exigirem estado, eventos ou animações client-side.
- **Colocação na rota:** Componentes exclusivos da landing page devem ser criados em `src/app/_components/`.

---

## 1. Aparência, Tema e Conteúdo

- **Tema integrado ao projeto:** Utilizar os tokens semânticos de `src/app/globals.css` (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `bg-card`, paleta `stone` + acento `emerald`). A alternância claro/escuro deve usar o `ModeToggle` (`next-themes`) já presente no projeto, garantindo consistência com `/dashboard` e funcionamento correto da máscara da galeria em ambos os temas.
- **Tipografia:** Utilizar uma fonte sem serifa clássica e amplamente adotada em sistemas web — **Inter** (`next/font/google`), configurada globalmente em `src/app/layout.tsx` e mapeada em `--font-sans` / `--font-heading` no `src/app/globals.css`.
- **Header (`src/app/_components/hero-header.tsx`):**
  - Borda inferior discreta (`border-b border-border`), conteúdo centralizado com `max-w-[1232px]` e altura de `76px` no desktop (`68px` em telas de até `640px`).
  - **Esquerda:** Marca **Planejador de Viagens** com ícone `Compass` da `lucide-react` em `text-primary`.
  - **Centro (desktop):** Links de navegação reais: `Destinos` (`#destinos`) e `Painel` (`/dashboard`).
  - **Direita:** `ModeToggle` + CTA principal arredondado (`Começar a planejar` → `/dashboard`) com ícone `ArrowUpRight`.
  - **Mobile (`<= 640px`):** Ocultar navegação desktop e CTA do header; exibir botão de menu (`Menu`/`X` ou `Sheet` do shadcn/ui) que abre a navegação móvel com `aria-expanded` e fecha ao clicar em qualquer link.
- **Hero centralizado (`src/app/_components/hero-section.tsx`):**
  - Amplo respiro vertical, sem card ou painel em volta do texto.
  - **Eyebrow:** Ponto luminoso em `bg-primary` seguido do texto `Planeje cada detalhe da sua próxima jornada`.
  - **Título (`<h1>`) em duas linhas:**
    - `Seu próximo destino.`
    - `Do sonho ao roteiro.`
    - Tipografia de impacto: `clamp(45px, 5.3vw, 80px)` no desktop (`86px` acima de `1700px`, `clamp(28px, 8.2vw, 52px)` no mobile), `font-semibold`/`font-bold`, `leading-[1.08]`, `tracking-[-0.055em]`, `text-balance`.
  - **Descrição:**
    - `Organize roteiros, hospedagens e experiências em um só lugar.`
    - `Explore destinos pelo mundo e transforme planos em viagens inesquecíveis.`
  - **Ações (CTAs):**
    - Botão principal arredondado (`rounded-full`) levando para `/dashboard`: `Planejar minha viagem` com ícone `ArrowUpRight`.
    - Link secundário levando para `#destinos`: `Explorar destinos` com ícone `ArrowRight`.
  - **Legenda sutil abaixo dos botões:** `ROTEIROS INTELIGENTES. VIAGENS INESQUECÍVEIS.` entre dois traços horizontais discretos.

---

## 2. Galeria 3D Infinita de Destinos (`src/app/_components/destinations-gallery.tsx`)

- Ocupa toda a largura disponível abaixo do hero, com recorte lateral (`overflow-hidden`) sem gerar rolagem horizontal na página.
- **Cinco colunas** de cartões grandes:
  - Largura por coluna: `385px` (desktop), `330px` (`<= 900px`), `260px` (`<= 640px`) e `455px` (`>= 1700px`).
  - Altura da galeria: `535px` (desktop), `480px` (`<= 900px`), `420px` (`<= 640px`) e `600px` (`>= 1700px`).
- **Cartões de destinos:**
  - Proporção `640 / 440`, raio de `12px` no desktop e `9px` no mobile, borda sutil (`border-border` / `border-white/15`) e sombra suave.
  - Imagens de **pontos turísticos, cidades e paisagens reais** (ex.: Rio de Janeiro, Paris, Kyoto, Santorini, Machu Picchu, Roma, Nova York, Patagônia), servidas via `next/image` a partir do **Unsplash** (`images.unsplash.com`), com `images.remotePatterns` configurado em `next.config.ts`.
  - **Não** sobrepor selos, textos ou rótulos nos cartões: elementos sobre as imagens quebram a máscara de fade no Chrome (o fade some e reaparece enquanto as colunas se movem). Cidade e país ficam apenas na lista `sr-only`.
  - **Carregamento das imagens:** Usar `next/image` com `width={640}` / `height={440}` (sem `fill`) e `loading="eager"` em todas as imagens da galeria. O lazy loading nativo não funciona dentro do viewport com `overflow: hidden` + transform 3D: os cartões fora da área visível nunca são carregados e as colunas aparecem com cartões vazios.
- **Perspectiva e movimento:**
  - Viewport externo com `perspective: 1200px` e `perspective-origin: 50% 0%`.
  - Plano interno inclinado: `translateX(-50%) rotateX(25deg) rotateY(-5deg) rotateZ(-10deg)` no desktop e `rotateX(22deg) rotateY(-5deg) rotateZ(-12deg)` no mobile.
  - **Separação de camadas:** A inclinação 3D pertence ao plano externo; o movimento vertical pertence a cada coluna interna. Não animar ambos no mesmo elemento.
  - Colunas de índice par sobem (`0` → `-50%`); colunas de índice ímpar descem (`-50%` → `0`).
  - Animação CSS `linear infinite`, com duração base de `42s` e acréscimo de `5s` por coluna, aplicando delays negativos (`-columnIndex * 9 - 8` segundos) para iniciar já preenchida.
  - Cada coluna renderiza dois grupos idênticos; o `padding-bottom` final de cada grupo deve ser igual ao `gap` entre os cartões (`22px` desktop / `15px` mobile) para um loop perfeitamente contínuo sem saltos.
  - A animação permanece ativa continuamente (inclusive no hover), sem controles de pausar/retomar ou textos sobrepostos na galeria.
- **Máscara de fade superior e inferior:**

```css
mask-image: linear-gradient(
  to bottom,
  transparent 0%,
  rgba(0, 0, 0, 0.12) 12%,
  rgba(0, 0, 0, 0.6) 26%,
  #000 38%,
  #000 54%,
  rgba(0, 0, 0, 0.55) 70%,
  rgba(0, 0, 0, 0.12) 88%,
  transparent 100%
);
```

- **Acessibilidade e redução de movimento:**
  - Respeitar `prefers-reduced-motion: reduce`: desativar a animação das colunas mantendo a composição inclinada visível.
  - Ocultar a estrutura duplicada da galeria com `aria-hidden="true"` e disponibilizar uma lista `sr-only` com os destinos exibidos e seus textos alternativos em `pt-BR`.

---

## 3. Animação Híbrida e Estrutura de Arquivos Esperada

- **Galeria 3D Infinita:** Animação 100% em CSS puro (`@keyframes` + `will-change: transform`) para 60fps constantes na GPU dentro de um Server Component.
- **Entrada e micro-interações:** Utilizar o pacote `motion` (`motion/react` + `<MotionConfig reducedMotion="user">`) para entrada escalonada (*stagger*) do eyebrow, título, descrição, CTAs e legenda no `hero-section.tsx`.

```text
next.config.ts                     # Configuração de images.remotePatterns para images.unsplash.com
src/app/
  page.tsx                         # Server Component — compõe Header, Hero e Galeria em <main> único
  globals.css                      # Keyframes da galeria infinita, fonte Inter e scroll suave
  _components/
    destinations-data.ts           # Catálogo tipado de destinos do Unsplash (src, alt, city, country)
    hero-header.tsx                # Client Component: navegação, ModeToggle, CTA /dashboard e menu mobile (Sheet)
    hero-section.tsx               # Client Component (motion): eyebrow, h1, descrição, CTAs e legenda com stagger
    destinations-gallery.tsx       # Server Component: galeria 3D inclinada de 5 colunas em movimento infinito
```

---

## 4. Contrato de Tipos e Props

- Definir tipos estritos em TypeScript (sem `any`):
  - `DestinationItem`: `{ src: string; alt: string; city: string; country: string }`
  - `NavItem`: `{ label: string; href: string }`
  - `ActionLink`: `{ label: string; href: string }`
- Permitir customização via props (`brand`, `eyebrow`, `title`, `description`, `destinations`, `navigation`, `primaryAction`, `secondaryAction`, `duration`, `className`), com `duration` padrão `42` segundos (fallback para `42` se inválido).
- Garantir foco visível (`focus-visible`), landmarks semânticos (`<header>`, `<nav>`, `<main>`, `<section>` sem `<main>` aninhado) e navegação via `next/link` para rotas internas.
