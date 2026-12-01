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

## Versão Original do Prompt
# Prompt completo — Header + Hero Forma com galeria infinita

Copie todo o conteúdo abaixo para a IA ou para a pessoa que vai implementar. O código do componente, o CSS e os oito SVGs são os arquivos da versão atual. Nenhum arquivo deste projeto precisa estar disponível no ambiente de destino: os conteúdos necessários estão incluídos neste prompt.

---

Implemente um componente independente de header + hero em React com TypeScript chamado `ProjectHero`, seguindo exatamente a especificação e o código abaixo. O resultado deve ser uma seção de apresentação com uma galeria de interfaces grandes, inclinadas em perspectiva, animadas continuamente em cinco colunas alternadas.

Entregue os arquivos funcionando no projeto de destino. Primeiro identifique sua estrutura e mantenha as convenções existentes. Em um projeto Vite, use CSS convencional importado pelo componente. Em Next.js com App Router, acrescente `'use client'` no topo do componente, adapte a importação de estilos conforme a estrutura e use o componente na página adequada. O comportamento visual deve permanecer igual.

## 1. Aparência e conteúdo

- Tema escuro inicial: fundo `#09090b`, texto principal `#f6f6f7`, texto secundário `#96969f`, destaque verde `#c3f88b`.
- Header com borda inferior discreta, conteúdo centralizado com largura máxima de 1232px e altura de 76px no desktop.
- À esquerda, marca `forma.` com um símbolo de asterisco em SVG. No centro, links `Componentes`, `Playground` e `Projeto`. À direita, alternância de tema e CTA `Começar um projeto`.
- Em telas de até 640px, header com altura de 68px: esconder a navegação desktop e o CTA; mostrar botão de menu que abre uma navegação móvel. Os links fecham o menu ao clicar.
- Hero centralizado, com bastante espaço, sem painel em volta do texto.
- Eyebrow: `Um bom começo para sua próxima grande ideia`, precedido por um ponto verde.
- Título em duas linhas: `Seu próximo projeto.` e `Um novo ponto de vista.`. Use os tamanhos, espaçamento negativo e breakpoints do CSS fornecido.
- Descrição: `Componentes independentes. Possibilidades infinitas.` e `Dê forma às suas ideias com interfaces que fazem a diferença.`
- Botão principal branco arredondado `Explorar componentes`, com seta diagonal. Link secundário `Abrir playground`, com seta horizontal.
- Abaixo dos botões, manter a legenda pequena `PENSADO NOS DETALHES. FEITO PARA VOCÊ.` entre dois traços.
- O tema claro troca as cores por meio das variáveis CSS da classe `ph-light`. A máscara da galeria deve funcionar também no tema claro.

## 2. Galeria, perspectiva e movimento

- Galeria abaixo do texto, ocupando toda a largura disponível, cortada nas laterais sem causar rolagem horizontal.
- Usar cinco colunas de cards grandes. Largura por coluna: 385px no desktop, 330px até 900px, 260px até 640px e 455px a partir de 1700px.
- Cards com proporção `640 / 440`, raio de 12px no desktop e 9px no mobile, borda discreta e sombra.
- As imagens são screenshots ilustrados de interfaces; use os oito SVGs locais fornecidos no final do prompt. As imagens ficam em `public/gallery/` e são acessadas por `/gallery/nome.svg`.
- Criar a sensação de um plano inclinado: `perspective: 1200px` no viewport e `translateX(-50%) rotateX(25deg) rotateY(-5deg) rotateZ(-10deg)` no plano de colunas. No mobile, usar `rotateX(22deg) rotateY(-5deg) rotateZ(-12deg)`.
- A inclinação pertence ao plano externo. O movimento vertical pertence a cada coluna interna. Não animar ambos no mesmo elemento.
- Colunas de índice par sobem; colunas de índice ímpar descem.
- Animação CSS `linear infinite`, com duração base de 42 segundos e acréscimo de 5 segundos por coluna. Aplicar os delays negativos do código para começar com a composição já preenchida.
- Cada coluna contém dois grupos exatamente iguais. O movimento vai de `0` a `-50%` ou de `-50%` a `0`. O gap final de cada grupo precisa ser igual ao gap entre imagens para evitar um salto no encontro entre as cópias.
- A animação deve continuar automaticamente, inclusive ao passar o mouse.
- Aplicar fade amplo e progressivo no topo e na parte inferior, usando a máscara exata:

```css
mask-image: linear-gradient(
  to bottom,
  transparent 0%,
  rgba(0, 0, 0, .12) 12%,
  rgba(0, 0, 0, .6) 26%,
  #000 38%,
  #000 54%,
  rgba(0, 0, 0, .55) 70%,
  rgba(0, 0, 0, .12) 88%,
  transparent 100%
);
```

- Altura da galeria: 535px no desktop, 480px até 900px, 420px até 640px e 600px a partir de 1700px.
- Não adicionar o texto `Design em movimento. Inspiração sem fim.`.
- Não adicionar botão de pausar/retomar, controles ou rodapé sobre a galeria.
- Respeitar `prefers-reduced-motion`: desativar o movimento quando essa preferência estiver ativa, mantendo as imagens visíveis e inclinadas.

## 3. API, integração e acessibilidade

Manter as props `brand`, `eyebrow`, `title`, `description`, `images`, `navigation`, `primaryAction`, `secondaryAction`, `duration` e `className`, conforme os tipos fornecidos.

- `images` recebe uma lista de `{ src, alt }`; aceitar imagens próprias sem alterar a estrutura visual.
- `duration` controla a duração base de um ciclo. Valores maiores resultam em movimento mais lento; valores inválidos usam 42 segundos.
- `title` e `description` aceitam `ReactNode`, permitindo quebras de linha explícitas.
- Usar links reais para os CTAs e a navegação; conectar `?demo=input` à rota de playground quando ela existir. Se não existir, configurar os destinos e rótulos pelas props conforme o exemplo de integração personalizada. Este pedido abrange o hero; a criação de um playground é uma tarefa separada.
- Não substituir o conteúdo de páginas existentes sem necessidade. Integrar o componente na página escolhida.
- A implementação não precisa de Tailwind, Framer Motion, GSAP ou biblioteca de ícones. Usar apenas React, TypeScript, CSS e SVGs inline.
- Preservar o foco visível, os rótulos dos botões, `aria-expanded` no menu, `aria-pressed` no tema e os landmarks semânticos.
- Ocultar as cópias decorativas da galeria dos leitores de tela; disponibilizar a lista única de descrições por meio de `.ph-sr-only`.
- Se o layout de destino já contém um `<main>`, adaptar o `<main className="ph-main">` do componente para `<div>` para evitar landmarks principais aninhados.

## 4. Código completo do componente

Criar `src/components/ProjectHero.tsx`:

```tsx
import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import './ProjectHero.css'

export type GalleryImage = {
  src: string
  alt: string
}

export type ProjectHeroProps = {
  brand?: string
  eyebrow?: string
  title?: ReactNode
  description?: ReactNode
  images?: GalleryImage[]
  navigation?: { label: string; href: string }[]
  primaryAction?: { label: string; href: string }
  secondaryAction?: { label: string; href: string }
  /** Duration of a complete loop in seconds. */
  duration?: number
  className?: string
}

const defaultImages: GalleryImage[] = [
  { src: '/gallery/studio.svg', alt: 'Landing page de um estúdio criativo, com tipografia lilás' },
  { src: '/gallery/analytics.svg', alt: 'Dashboard escuro com gráficos de desempenho' },
  { src: '/gallery/portfolio.svg', alt: 'Portfólio editorial com formas botânicas e tons creme' },
  { src: '/gallery/finance.svg', alt: 'Dashboard financeiro claro com detalhes em verde' },
  { src: '/gallery/music.svg', alt: 'Player de música com capa laranja e controles de áudio' },
  { src: '/gallery/shop.svg', alt: 'Loja de objetos de design com uma luminária escultural' },
  { src: '/gallery/newsletter.svg', alt: 'Página de newsletter lilás com composição tipográfica' },
  { src: '/gallery/travel.svg', alt: 'Página de viagens com uma paisagem montanhosa' },
]

const defaultNavigation = [
  { label: 'Componentes', href: '#galeria' },
  { label: 'Playground', href: '?demo=input' },
  { label: 'Projeto', href: '#sobre' },
]

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={diagonal ? 'M7 17 17 7M7 7h10v10' : 'M4 12h16m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function BrandMark() {
  return (
    <svg className="ph-brand-mark" width="27" height="27" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 2v28M2 16h28M6.1 6.1l19.8 19.8M6.1 25.9 25.9 6.1" stroke="currentColor" strokeWidth="5" />
    </svg>
  )
}

export default function ProjectHero({
  brand = 'forma.',
  eyebrow = 'Um bom começo para sua próxima grande ideia',
  title = <>Seu próximo projeto.<br />Um novo ponto de vista.</>,
  description = <>Componentes independentes. Possibilidades infinitas.<br />Dê forma às suas ideias com interfaces que fazem a diferença.</>,
  images = defaultImages,
  navigation = defaultNavigation,
  primaryAction = { label: 'Explorar componentes', href: '#galeria' },
  secondaryAction = { label: 'Abrir playground', href: '?demo=input' },
  duration = 42,
  className = '',
}: ProjectHeroProps) {
  const [light, setLight] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 42
  const columns = Array.from({ length: 5 }, (_, columnIndex) =>
    Array.from({ length: Math.max(3, Math.ceil(images.length / 2)) }, (_, imageIndex) =>
      images[(columnIndex * 2 + imageIndex) % images.length],
    ).filter((item): item is GalleryImage => Boolean(item)),
  )

  return (
    <div className={`project-hero ${light ? 'ph-light' : ''} ${className}`}>
      <header className="ph-header">
        <div className="ph-header-inner">
          <a className="ph-brand" href="#sobre" aria-label={`${brand} — início`}><BrandMark /><span>{brand}</span></a>
          <nav className="ph-desktop-nav" aria-label="Navegação principal">
            {navigation.map((item) => <a key={item.label} href={item.href}>{item.label}</a>)}
          </nav>
          <div className="ph-header-actions">
            <button className="ph-theme" type="button" aria-label={light ? 'Ativar tema escuro' : 'Ativar tema claro'} aria-pressed={light} onClick={() => setLight((current) => !current)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.5" /><path d="M12 5a7 7 0 0 1 0 14Z" fill="currentColor" /></svg>
            </button>
            <a className="ph-header-cta" href={primaryAction.href}>Começar um projeto <Arrow diagonal /></a>
            <button className="ph-menu-toggle" type="button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="ph-mobile-menu" onClick={() => setMenuOpen((current) => !current)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={menuOpen ? 'm6 6 12 12M6 18 18 6' : 'M4 8h16M4 16h16'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
        {menuOpen && <nav id="ph-mobile-menu" className="ph-mobile-nav" aria-label="Navegação móvel">
          {navigation.map((item) => <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}<Arrow diagonal /></a>)}
        </nav>}
      </header>

      <main className="ph-main">
        <section className="ph-intro" id="sobre" aria-labelledby="ph-title">
          <div className="ph-eyebrow"><span />{eyebrow}</div>
          <h1 id="ph-title">{title}</h1>
          <p className="ph-description">{description}</p>
          <div className="ph-hero-actions">
            <a className="ph-primary" href={primaryAction.href}>{primaryAction.label}<Arrow diagonal /></a>
            <a className="ph-secondary" href={secondaryAction.href}>{secondaryAction.label}<Arrow /></a>
          </div>
          <div className="ph-caption"><span className="ph-caption-line" />PENSADO NOS DETALHES. FEITO PARA VOCÊ.<span className="ph-caption-line" /></div>
        </section>

        <section className="ph-gallery" id="galeria" aria-label="Galeria de interfaces em movimento">
          <div className="ph-gallery-viewport">
            <div className="ph-gallery-plane" aria-hidden="true">
              {columns.map((column, columnIndex) => (
                <div className={`ph-column ${columnIndex % 2 ? 'ph-column-down' : ''}`} key={columnIndex} style={{ '--ph-duration': `${safeDuration + columnIndex * 5}s`, '--ph-delay': `${-columnIndex * 9 - 8}s` } as CSSProperties}>
                  {[0, 1].map((copy) => (
                    <div className="ph-image-group" key={copy}>
                      {column.map((item, index) => <div className="ph-image-card" key={`${index}-${item.src}`}><img src={item.src} alt="" width="640" height="440" draggable={false} decoding="async" /></div>)}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <ul className="ph-sr-only">{images.map((image, index) => <li key={`${index}-${image.src}`}>{image.alt}</li>)}</ul>

        </section>
      </main>
    </div>
  )
}
```

## 5. CSS completo

Criar `src/components/ProjectHero.css`:

```css
.project-hero {
  --ph-bg: #09090b;
  --ph-text: #f6f6f7;
  --ph-muted: #96969f;
  --ph-line: #ffffff12;
  --ph-accent: #c3f88b;
  --ph-button-bg: #f5f5f6;
  --ph-button-text: #141416;
  --ph-card-bg: #161619;
  min-height: 100svh;
  overflow: hidden;
  background: var(--ph-bg);
  color: var(--ph-text);
  font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.project-hero.ph-light { --ph-bg: #f8f8f5; --ph-text: #171719; --ph-muted: #62626b; --ph-line: #00000012; --ph-accent: #4e792d; --ph-button-bg: #19191c; --ph-button-text: #fff; --ph-card-bg: #e9e9e5; }
.project-hero *, .project-hero *::before, .project-hero *::after { box-sizing: border-box; }
.project-hero a { color: inherit; text-decoration: none; }
.project-hero button { font: inherit; cursor: pointer; }
.project-hero a:focus-visible, .project-hero button:focus-visible { outline: 2px solid var(--ph-accent); outline-offset: 5px; }
.ph-header { position: relative; z-index: 10; border-bottom: 1px solid var(--ph-line); }
.ph-header-inner { max-width: 1232px; height: 76px; margin: 0 auto; padding: 0 32px; display: flex; align-items: center; }
.ph-brand { display: inline-flex; align-items: center; gap: 11px; font-size: 27px; font-weight: 750; letter-spacing: -1.4px; }
.ph-brand-mark { color: var(--ph-accent); }
.ph-desktop-nav { display: flex; gap: 32px; margin-left: 66px; font-size: 13px; font-weight: 500; color: var(--ph-muted); }
.ph-desktop-nav a, .ph-secondary { transition: color .2s; }
.ph-desktop-nav a:hover, .ph-secondary:hover { color: var(--ph-text); }
.ph-header-actions { margin-left: auto; display: flex; align-items: center; gap: 25px; }
.ph-theme, .ph-menu-toggle { display: grid; place-items: center; width: 32px; height: 32px; border: 0; background: transparent; color: var(--ph-text); border-radius: 50%; }
.ph-theme:hover { background: var(--ph-line); }
.ph-header-cta { display: inline-flex; align-items: center; gap: 16px; padding: 11px 18px; border-radius: 999px; background: var(--ph-button-bg); color: var(--ph-button-text) !important; font-size: 12px; font-weight: 550; transition: transform .2s; }
.ph-header-cta:hover, .ph-primary:hover { transform: translateY(-2px); }
.ph-menu-toggle, .ph-mobile-nav { display: none; }
.ph-intro { position: relative; z-index: 2; padding: 59px 24px 0; text-align: center; }
.ph-eyebrow { display: inline-flex; align-items: center; gap: 9px; font-size: 11px; letter-spacing: .2px; color: var(--ph-muted); }
.ph-eyebrow > span { width: 6px; height: 6px; border-radius: 50%; background: var(--ph-accent); box-shadow: 0 0 12px #c3f88b30; }
.ph-intro h1 { max-width: 1150px; margin: 23px auto 23px; font-size: clamp(45px, 5.3vw, 80px); font-weight: 650; line-height: 1.08; letter-spacing: -.065em; text-wrap: balance; }
.ph-description { margin: 0 auto; max-width: 620px; color: var(--ph-muted); font-size: 16px; line-height: 1.8; letter-spacing: -.25px; text-wrap: pretty; }
.ph-hero-actions { display: flex; justify-content: center; align-items: center; gap: 32px; margin-top: 29px; }
.ph-primary { display: inline-flex; align-items: center; justify-content: center; gap: 21px; padding: 16px 24px; border-radius: 999px; background: var(--ph-button-bg); color: var(--ph-button-text) !important; font-size: 13px; font-weight: 550; transition: transform .2s; }
.ph-secondary { display: inline-flex; align-items: center; gap: 12px; color: var(--ph-muted) !important; font-size: 13px; font-weight: 500; }
.ph-secondary:hover { color: var(--ph-text) !important; }
.ph-caption { display: flex; justify-content: center; align-items: center; gap: 13px; margin-top: 35px; color: var(--ph-muted); font-size: 8px; font-weight: 500; letter-spacing: 1.8px; opacity: .65; }
.ph-caption-line { width: 26px; height: 1px; background: var(--ph-muted); opacity: .3; }
.ph-gallery { position: relative; height: 535px; margin-top: 5px; isolation: isolate; }
.ph-gallery-viewport { position: absolute; inset: 0; overflow: hidden; perspective: 1200px; perspective-origin: 50% 0%; mask-image: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, .12) 12%, rgba(0, 0, 0, .6) 26%, #000 38%, #000 54%, rgba(0, 0, 0, .55) 70%, rgba(0, 0, 0, .12) 88%, transparent 100%); }
.ph-gallery-plane { position: absolute; top: -170px; left: 50%; display: flex; align-items: flex-start; gap: 22px; width: max-content; transform: translateX(-50%) rotateX(25deg) rotateY(-5deg) rotateZ(-10deg); transform-origin: 50% 30%; }
.ph-column { flex: 0 0 385px; width: 385px; animation: ph-scroll-up var(--ph-duration, 42s) linear infinite; animation-delay: var(--ph-delay, 0s); will-change: transform; }
.ph-column-down { animation-name: ph-scroll-down; }
.ph-image-group { display: flex; flex-direction: column; gap: 22px; padding-bottom: 22px; }
.ph-image-card { overflow: hidden; flex: none; aspect-ratio: 640 / 440; border-radius: 12px; border: 1px solid #ffffff20; background: var(--ph-card-bg); box-shadow: 0 6px 30px #00000035; }
.ph-image-card img { display: block; width: 100%; height: 100%; object-fit: cover; }
.ph-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
@keyframes ph-scroll-up { from { transform: translateY(0); } to { transform: translateY(-50%); } }
@keyframes ph-scroll-down { from { transform: translateY(-50%); } to { transform: translateY(0); } }
@media (min-width: 1700px) { .ph-intro { padding-top: 70px; } .ph-intro h1 { font-size: 86px; } .ph-gallery { height: 600px; } .ph-column { flex-basis: 455px; width: 455px; } }
@media (max-width: 900px) { .ph-header-inner { padding: 0 24px; } .ph-desktop-nav { margin-left: 40px; gap: 24px; } .ph-header-actions { gap: 12px; } .ph-header-cta { padding: 10px 14px; gap: 10px; } .ph-intro { padding-top: 55px; } .ph-intro h1 { font-size: clamp(44px, 6.8vw, 64px); } .ph-column { flex-basis: 330px; width: 330px; } .ph-gallery { height: 480px; } }
@media (max-width: 640px) {
  .ph-header-inner { height: 68px; padding: 0 20px; }
  .ph-brand { font-size: 24px; }
  .ph-brand-mark { width: 23px; height: 23px; }
  .ph-desktop-nav, .ph-header-cta { display: none; }
  .ph-menu-toggle { display: grid; }
  .ph-mobile-nav { display: flex; flex-direction: column; position: absolute; top: 100%; left: 0; right: 0; padding: 12px 20px 20px; border-bottom: 1px solid var(--ph-line); background: var(--ph-bg); }
  .ph-mobile-nav a { display: flex; align-items: center; justify-content: space-between; padding: 15px 0; color: var(--ph-muted); font-size: 14px; }
  .ph-intro { padding: 46px 20px 0; }
  .ph-eyebrow { font-size: 9px; gap: 7px; }
  .ph-intro h1 { margin-top: 25px; margin-bottom: 22px; font-size: clamp(25px, 8.2vw, 52px); line-height: 1.12; letter-spacing: -.06em; }
  .ph-description { max-width: 360px; font-size: 13px; line-height: 1.8; }
  .ph-description br { display: none; }
  .ph-hero-actions { gap: 23px; margin-top: 27px; }
  .ph-primary { padding: 15px 18px; gap: 12px; font-size: 11px; }
  .ph-secondary { gap: 8px; font-size: 11px; }
  .ph-caption { margin-top: 30px; font-size: 7px; letter-spacing: 1.1px; gap: 9px; }
  .ph-caption-line { width: 17px; }
  .ph-gallery { height: 420px; margin-top: 12px; }
  .ph-gallery-plane { top: -110px; gap: 15px; transform: translateX(-50%) rotateX(22deg) rotateY(-5deg) rotateZ(-12deg); }
  .ph-column { flex-basis: 260px; width: 260px; }
  .ph-image-group { gap: 15px; padding-bottom: 15px; }
  .ph-image-card { border-radius: 9px; }
}
@media (max-width: 360px) { .ph-hero-actions { gap: 16px; } .ph-primary { padding: 14px; } .ph-secondary { font-size: 10px; } }
@media (prefers-reduced-motion: reduce) { .ph-column { animation: none; will-change: auto; } .ph-column:nth-child(2n) { transform: translateY(-120px); } .ph-header-cta, .ph-primary, .ph-desktop-nav a, .ph-secondary { transition: none; } }
```

## 6. Estilos globais mínimos

Em uma aplicação nova, criar `src/global.css` com o conteúdo abaixo. Em uma aplicação existente, integrar essas regras ao reset já utilizado, preservando os estilos das outras páginas. A fonte Inter é preferencial quando já estiver disponível; o componente inclui fallbacks e não depende de uma fonte remota.

```css
html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}

body,
#root {
  min-width: 320px;
  min-height: 100svh;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

## 7. Exemplo de uso

Para renderizar o componente com os textos e as imagens originais:

```tsx
import ProjectHero from './components/ProjectHero'
import './global.css'

export default function App() {
  return <ProjectHero />
}
```

Para integrar em outro projeto, personalizando conteúdo e conectando somente as seções existentes:

```tsx
import ProjectHero from './components/ProjectHero'
import './global.css'

export default function App() {
  return (
    <ProjectHero
      brand="Meu projeto."
      eyebrow="Um novo jeito de criar"
      title={<>Grandes ideias.<br />Novas possibilidades.</>}
      description={<>Design e tecnologia em cada detalhe.<br />Conheça os projetos que estamos construindo.</>}
      navigation={[
        { label: 'Projetos', href: '#galeria' },
        { label: 'Sobre', href: '#sobre' },
      ]}
      primaryAction={{ label: 'Ver projetos', href: '#galeria' }}
      secondaryAction={{ label: 'Conhecer o projeto', href: '#sobre' }}
      duration={42}
    />
  )
}
```

Omitir `images` mantém os oito SVGs locais. Para usar screenshots próprios, salvar os arquivos no projeto e passar caminhos existentes:

```tsx
<ProjectHero
  images={[
    { src: '/imagens/projeto-1.webp', alt: 'Página inicial do primeiro projeto' },
    { src: '/imagens/projeto-2.webp', alt: 'Dashboard do segundo projeto' },
    { src: '/imagens/projeto-3.webp', alt: 'Portfólio do terceiro projeto' },
  ]}
  duration={50}
/>
```

Em Vite, usar a entrada React já existente. Caso seja uma aplicação nova, um exemplo de `src/index.tsx` é:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

O `index.html` deve conter `<div id="root"></div>` e carregar essa entrada. Usar `lang="pt-BR"`, a meta viewport e o título `Forma — Seu próximo projeto`.

## 8. Imagens SVG completas

Salvar cada conteúdo no caminho indicado, em UTF-8. Estes SVGs reproduzem as imagens da implementação original e dispensam downloads ou serviços externos.

### `public/gallery/studio.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs></defs><rect width="640" height="440" fill="#1a1520"/><g font-family="Arial,Helvetica,sans-serif"><text x="30" y="36" fill="#d9c8ff" font-size="18" font-weight="700" >orbit®</text><text x="380" y="35" fill="#d9c8ff" font-size="9" font-weight="400" >Work</text><text x="450" y="35" fill="#d9c8ff" font-size="9" font-weight="400" >Studio</text><text x="520" y="35" fill="#d9c8ff" font-size="9" font-weight="400" >Contact</text><path d="M24 55L616 55" stroke="#d9c8ff25" stroke-width="1" fill="none"/><text x="30" y="94" fill="#ab9bc5" font-size="8" font-weight="600" letter-spacing="2">INDEPENDENT DESIGN STUDIO</text><text x="28" y="160" fill="#d9c8ff" font-size="66" font-weight="700" letter-spacing="-4">We make</text><text x="28" y="224" fill="#d9c8ff" font-size="66" font-weight="700" letter-spacing="-4">good things</text><text x="28" y="288" fill="#d9c8ff" font-size="66" font-weight="700" letter-spacing="-4">happen.</text><text x="32" y="337" fill="#aaa0bb" font-size="12" font-weight="400" >Strategy, design &amp; a little bit of magic.</text><rect x="30" y="364" width="129" height="35" fill="#d9c8ff" rx="20" stroke="none"/><text x="48" y="386" fill="#1a1520" font-size="10" font-weight="600" >Explore our work ↗</text><text x="526" y="409" fill="#ab9bc5" font-size="8" font-weight="400" >EST. 2024</text><g transform="translate(472 217)"><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(0)"/><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(45)"/><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(90)"/><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(135)"/><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(180)"/><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(225)"/><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(270)"/><ellipse cx="0" cy="0" rx="41" ry="115" fill="none" stroke="#c6a4ff" stroke-width="1.5" transform="rotate(315)"/><circle cx="0" cy="0" r="29" fill="#d9c8ff"/></g></g></svg>
```

### `public/gallery/analytics.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs><linearGradient id="chart" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c5ee93" stop-opacity=".2"/><stop offset="1" stop-color="#c5ee93" stop-opacity="0"/></linearGradient></defs><rect width="640" height="440" fill="#17181b"/><g font-family="Arial,Helvetica,sans-serif"><rect x="0" y="0" width="116" height="440" fill="#111214" rx="0" stroke="none"/><text x="17" y="32" fill="#eaeaea" font-size="18" font-weight="700" >◎  pulse</text><text x="17" y="70" fill="#64666d" font-size="7" font-weight="600" letter-spacing="1.5">WORKSPACE</text><rect x="9" y="71" width="99" height="29" fill="#252829" rx="5" stroke="none"/><circle cx="22" cy="85" r="3" fill="#ccf797"/><text x="33" y="88" fill="#eee" font-size="9" font-weight="400" >Overview</text><circle cx="22" cy="120" r="3" fill="#696c72"/><text x="33" y="123" fill="#85878d" font-size="9" font-weight="400" >Analytics</text><circle cx="22" cy="155" r="3" fill="#696c72"/><text x="33" y="158" fill="#85878d" font-size="9" font-weight="400" >Audience</text><circle cx="22" cy="190" r="3" fill="#696c72"/><text x="33" y="193" fill="#85878d" font-size="9" font-weight="400" >Campaigns</text><circle cx="22" cy="225" r="3" fill="#696c72"/><text x="33" y="228" fill="#85878d" font-size="9" font-weight="400" >Reports</text><path d="M14 300L100 300" stroke="#2a2b2d" stroke-width="1" fill="none"/><text x="18" y="330" fill="#85878d" font-size="9" font-weight="400" >⚙  Settings</text><text x="140" y="32" fill="#ededee" font-size="15" font-weight="600" >Overview</text><text x="140" y="55" fill="#777a82" font-size="9" font-weight="400" >Welcome back, Alex. Here is your daily overview.</text><rect x="519" y="19" width="98" height="27" fill="#222427" rx="6" stroke="none"/><text x="533" y="37" fill="#b5b6bc" font-size="8" font-weight="400" >Last 30 days  ⌄</text><rect x="140" y="78" width="151" height="97" fill="#1b1c1f" rx="8" stroke="#2b2c30"/><text x="153" y="101" fill="#85878d" font-size="9" font-weight="400" >Total revenue</text><text x="153" y="135" fill="#f1f1f2" font-size="25" font-weight="600" >$48,295</text><text x="153" y="158" fill="#c5ee93" font-size="8" font-weight="400" >+12.8% this month</text><rect x="303" y="78" width="151" height="97" fill="#1b1c1f" rx="8" stroke="#2b2c30"/><text x="316" y="101" fill="#85878d" font-size="9" font-weight="400" >Active users</text><text x="316" y="135" fill="#f1f1f2" font-size="25" font-weight="600" >8,492</text><text x="316" y="158" fill="#c5ee93" font-size="8" font-weight="400" >+8.2% this month</text><rect x="466" y="78" width="151" height="97" fill="#1b1c1f" rx="8" stroke="#2b2c30"/><text x="479" y="101" fill="#85878d" font-size="9" font-weight="400" >Conversion</text><text x="479" y="135" fill="#f1f1f2" font-size="25" font-weight="600" >6.84%</text><text x="479" y="158" fill="#c5ee93" font-size="8" font-weight="400" >+2.6% this month</text><rect x="140" y="191" width="477" height="168" fill="#1b1c1f" rx="8" stroke="#2b2c30"/><text x="156" y="214" fill="#eee" font-size="11" font-weight="600" >Revenue over time</text><text x="517" y="214" fill="#c5ee93" font-size="8" font-weight="400" >● Revenue</text><path d="M156 239L599 239" stroke="#2b2d30" stroke-width="1" fill="none"/><path d="M156 271L599 271" stroke="#2b2d30" stroke-width="1" fill="none"/><path d="M156 303L599 303" stroke="#2b2d30" stroke-width="1" fill="none"/><path d="M156 335L599 335" stroke="#2b2d30" stroke-width="1" fill="none"/><path d="M156 324 185 313 216 319 247 296 277 304 307 274 337 285 368 257 398 270 428 245 458 260 488 228 519 237 550 223 599 221V341H156Z" fill="url(#chart)"/><path d="M156 324 185 313 216 319 247 296 277 304 307 274 337 285 368 257 398 270 428 245 458 260 488 228 519 237 550 223 599 221" fill="none" stroke="#c5ee93" stroke-width="2.5" stroke-linejoin="round"/><rect x="140" y="374" width="477" height="48" fill="#1b1c1f" rx="7" stroke="#2b2c30"/><text x="156" y="394" fill="#b5b6bc" font-size="9" font-weight="400" >Recent activity</text><text x="156" y="410" fill="#777a82" font-size="8" font-weight="400" >New subscription from Olivia Miller</text><text x="553" y="408" fill="#c5ee93" font-size="11" font-weight="600" >+$129</text></g></svg>
```

### `public/gallery/portfolio.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs><linearGradient id="petal"><stop stop-color="#d8663c"/><stop offset=".6" stop-color="#eeb581"/><stop offset="1" stop-color="#f3d5ac"/></linearGradient></defs><rect width="640" height="440" fill="#f3f0e5"/><g font-family="Arial,Helvetica,sans-serif"><text x="30" y="36" fill="#343329" font-size="18" font-weight="700" >alma.</text><text x="380" y="35" fill="#343329" font-size="9" font-weight="400" >Selected work</text><text x="450" y="35" fill="#343329" font-size="9" font-weight="400" >About</text><text x="520" y="35" fill="#343329" font-size="9" font-weight="400" >Say hello</text><path d="M24 55L616 55" stroke="#34332925" stroke-width="1" fill="none"/><text x="29" y="96" fill="#817f70" font-size="8" font-weight="400" letter-spacing="2">DESIGNER &amp; ART DIRECTOR</text><text x="27" y="163" fill="#343329" font-size="62" font-weight="500" letter-spacing="-3">A softer</text><text x="27" y="225" fill="#343329" font-size="62" font-weight="500" letter-spacing="-3">kind of</text><text x="27" y="287" fill="#343329" font-size="62" font-weight="500" letter-spacing="-3">different.</text><text x="30" y="333" fill="#817f70" font-size="11" font-weight="400" >Thoughtful identities for people</text><text x="30" y="350" fill="#817f70" font-size="11" font-weight="400" >who see the world a little differently.</text><path d="M30 387L206 387" stroke="#b7b3a0" stroke-width="1" fill="none"/><text x="30" y="409" fill="#817f70" font-size="9" font-weight="400" >Selected projects, 2024—2026</text><text x="574" y="412" fill="#343329" font-size="20" font-weight="400" >↓</text><rect x="340" y="80" width="267" height="300" fill="#dedccc" rx="130" stroke="none"/><g transform="translate(475 221)"><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(0)"/><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(45)"/><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(90)"/><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(135)"/><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(180)"/><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(225)"/><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(270)"/><ellipse cx="0" cy="-55" rx="34" ry="67" fill="url(#petal)" transform="rotate(315)"/><circle cx="0" cy="0" r="30" fill="#5d422a"/><circle cx="0" cy="0" r="23" fill="#866548"/></g></g></svg>
```

### `public/gallery/finance.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs></defs><rect width="640" height="440" fill="#ffffff"/><g font-family="Arial,Helvetica,sans-serif"><rect x="0" y="0" width="135" height="440" fill="#f2f3ee" rx="0" stroke="none"/><text x="21" y="37" fill="#293629" font-size="23" font-weight="700" >mint</text><text x="21" y="70" fill="#939b8b" font-size="7" font-weight="600" letter-spacing="1">PERSONAL FINANCE</text><rect x="10" y="89" width="114" height="31" fill="#dcebcf" rx="6" stroke="none"/><circle cx="24" cy="104" r="4" fill="#52773d"/><text x="36" y="108" fill="#3f4c37" font-size="9" font-weight="400" >Dashboard</text><circle cx="24" cy="143" r="4" fill="#a1a89b"/><text x="36" y="147" fill="#848b7e" font-size="9" font-weight="400" >Transactions</text><circle cx="24" cy="182" r="4" fill="#a1a89b"/><text x="36" y="186" fill="#848b7e" font-size="9" font-weight="400" >My accounts</text><circle cx="24" cy="221" r="4" fill="#a1a89b"/><text x="36" y="225" fill="#848b7e" font-size="9" font-weight="400" >Budgets</text><circle cx="24" cy="260" r="4" fill="#a1a89b"/><text x="36" y="264" fill="#848b7e" font-size="9" font-weight="400" >Investments</text><text x="158" y="37" fill="#303c2a" font-size="18" font-weight="600" >Your money, at a glance.</text><text x="158" y="59" fill="#959d8e" font-size="9" font-weight="400" >A little clarity goes a long way.</text><circle cx="593" cy="32" r="13" fill="#dcebcf"/><text x="584" y="36" fill="#52773d" font-size="8" font-weight="600" >AM</text><rect x="158" y="83" width="272" height="136" fill="#d9ebc8" rx="12" stroke="none"/><text x="177" y="108" fill="#738866" font-size="8" font-weight="600" letter-spacing="1">TOTAL BALANCE</text><text x="176" y="151" fill="#304425" font-size="37" font-weight="600" letter-spacing="-1.5">$24,680.00</text><rect x="176" y="177" width="105" height="25" fill="#fff" rx="14" stroke="none"/><text x="189" y="194" fill="#587c40" font-size="8" font-weight="400" >↗  12.4% this month</text><rect x="445" y="83" width="171" height="136" fill="#fafbf7" rx="12" stroke="#e8ece1"/><text x="461" y="107" fill="#7f8975" font-size="10" font-weight="400" >Monthly goal</text><circle cx="530" cy="164" r="33" fill="#e3ecd9"/><circle cx="530" cy="164" r="33" fill="none" stroke="#618444" stroke-width="8" stroke-dasharray="155 53" transform="rotate(-90 530 164)"/><text x="514" y="169" fill="#35472b" font-size="17" font-weight="600" >75%</text><text x="158" y="252" fill="#35472b" font-size="12" font-weight="600" >Cash flow</text><text x="537" y="252" fill="#7f8975" font-size="8" font-weight="400" >This month ⌄</text><rect x="177" y="360" width="13" height="47" fill="#bdd2aa" rx="3" stroke="none"/><rect x="192" y="375.98" width="9" height="31.020000000000003" fill="#e3ebdc" rx="3" stroke="none"/><rect x="216" y="345" width="13" height="62" fill="#bdd2aa" rx="3" stroke="none"/><rect x="231" y="366.08" width="9" height="40.92" fill="#e3ebdc" rx="3" stroke="none"/><rect x="255" y="357" width="13" height="50" fill="#bdd2aa" rx="3" stroke="none"/><rect x="270" y="374.0" width="9" height="33.0" fill="#e3ebdc" rx="3" stroke="none"/><rect x="294" y="321" width="13" height="86" fill="#bdd2aa" rx="3" stroke="none"/><rect x="309" y="350.24" width="9" height="56.760000000000005" fill="#e3ebdc" rx="3" stroke="none"/><rect x="333" y="339" width="13" height="68" fill="#bdd2aa" rx="3" stroke="none"/><rect x="348" y="362.12" width="9" height="44.88" fill="#e3ebdc" rx="3" stroke="none"/><rect x="372" y="304" width="13" height="103" fill="#bdd2aa" rx="3" stroke="none"/><rect x="387" y="339.02" width="9" height="67.98" fill="#e3ebdc" rx="3" stroke="none"/><rect x="411" y="315" width="13" height="92" fill="#bdd2aa" rx="3" stroke="none"/><rect x="426" y="346.28" width="9" height="60.720000000000006" fill="#e3ebdc" rx="3" stroke="none"/><rect x="450" y="280" width="13" height="127" fill="#bdd2aa" rx="3" stroke="none"/><rect x="465" y="323.18" width="9" height="83.82000000000001" fill="#e3ebdc" rx="3" stroke="none"/><rect x="489" y="296" width="13" height="111" fill="#bdd2aa" rx="3" stroke="none"/><rect x="504" y="333.74" width="9" height="73.26" fill="#e3ebdc" rx="3" stroke="none"/><rect x="528" y="265" width="13" height="142" fill="#bdd2aa" rx="3" stroke="none"/><rect x="543" y="313.28" width="9" height="93.72" fill="#e3ebdc" rx="3" stroke="none"/><rect x="567" y="279" width="13" height="128" fill="#bdd2aa" rx="3" stroke="none"/><rect x="582" y="322.52" width="9" height="84.48" fill="#e3ebdc" rx="3" stroke="none"/><path d="M158 408L616 408" stroke="#e5e9df" stroke-width="1" fill="none"/><text x="174" y="426" fill="#939b8b" font-size="7" font-weight="400" >01</text><text x="367" y="426" fill="#939b8b" font-size="7" font-weight="400" >15</text><text x="598" y="426" fill="#939b8b" font-size="7" font-weight="400" >30</text></g></svg>
```

### `public/gallery/music.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs></defs><rect width="640" height="440" fill="#1b1c19"/><g font-family="Arial,Helvetica,sans-serif"><text x="27" y="34" fill="#efefee" font-size="13" font-weight="700" letter-spacing="3">SONORA</text><text x="487" y="34" fill="#8e8e8d" font-size="8" font-weight="400" letter-spacing="1">DISCOVER</text><text x="568" y="34" fill="#8e8e8d" font-size="8" font-weight="400" letter-spacing="1">LIBRARY</text><path d="M24 54L616 54" stroke="#333331" stroke-width="1" fill="none"/><rect x="27" y="79" width="271" height="273" fill="#f26132" rx="8" stroke="none"/><circle cx="163" cy="215" r="102" fill="#20201e"/><circle cx="163" cy="215" r="77" fill="none" stroke="#3b3b38" stroke-width="1"/><circle cx="163" cy="215" r="58" fill="none" stroke="#3b3b38" stroke-width="1"/><circle cx="163" cy="215" r="39" fill="#f26132"/><circle cx="163" cy="215" r="7" fill="#20201e"/><text x="44" y="105" fill="#26231d" font-size="11" font-weight="700" letter-spacing="3">AFTER HOURS</text><text x="46" y="333" fill="#26231d" font-size="9" font-weight="600" >VOL. 004</text><text x="328" y="100" fill="#8e8e8d" font-size="8" font-weight="600" letter-spacing="2">CURATED PLAYLIST</text><text x="326" y="151" fill="#f4f4ee" font-size="34" font-weight="600" letter-spacing="-1">Late nights.</text><text x="326" y="191" fill="#f4f4ee" font-size="34" font-weight="600" letter-spacing="-1">Good sounds.</text><text x="329" y="222" fill="#8e8e8d" font-size="9" font-weight="400" >A soundtrack for when the world slows down.</text><text x="329" y="239" fill="#8e8e8d" font-size="9" font-weight="400" >24 tracks · 1 hr 42 min</text><circle cx="352" cy="281" r="22" fill="#f26132"/><path d="m347 272 14 9-14 9Z" fill="#1d1e1b"/><text x="388" y="285" fill="#e9e9e6" font-size="11" font-weight="600" >Start listening</text><path d="M329 320L610 320" stroke="#333331" stroke-width="1" fill="none"/><text x="329" y="345" fill="#73736e" font-size="9" font-weight="400" >01</text><text x="360" y="345" fill="#dededa" font-size="11" font-weight="400" >Midnight City</text><text x="580" y="345" fill="#73736e" font-size="9" font-weight="400" >4:03</text><text x="360" y="362" fill="#73736e" font-size="8" font-weight="400" >M83</text><rect x="27" y="379" width="585" height="43" fill="#282926" rx="7" stroke="none"/><text x="46" y="397" fill="#969690" font-size="8" font-weight="400" >♪  Now playing</text><text x="46" y="411" fill="#dededa" font-size="9" font-weight="400" >Weightless — Marconi Union</text><path d="M270 401L526 401" stroke="#50514c" stroke-width="3" fill="none"/><path d="M270 401L370 401" stroke="#f26132" stroke-width="3" fill="none"/><circle cx="370" cy="401" r="4" fill="#f26132"/><text x="546" y="405" fill="#dededa" font-size="14" font-weight="400" >Ⅱ   ›</text></g></svg>
```

### `public/gallery/shop.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs><linearGradient id="lamp"><stop stop-color="#8a897f"/><stop offset=".45" stop-color="#efecdf"/><stop offset="1" stop-color="#a4a196"/></linearGradient><linearGradient id="stem"><stop stop-color="#85857e"/><stop offset=".5" stop-color="#c5c2b6"/><stop offset="1" stop-color="#88877e"/></linearGradient></defs><rect width="640" height="440" fill="#242521"/><g font-family="Arial,Helvetica,sans-serif"><text x="30" y="36" fill="#e8e8e4" font-size="18" font-weight="700" >OBJECTS.</text><text x="380" y="35" fill="#e8e8e4" font-size="9" font-weight="400" >Collection</text><text x="450" y="35" fill="#e8e8e4" font-size="9" font-weight="400" >Our story</text><text x="520" y="35" fill="#e8e8e4" font-size="9" font-weight="400" >Bag (0)</text><path d="M24 55L616 55" stroke="#e8e8e425" stroke-width="1" fill="none"/><text x="30" y="97" fill="#8b8b84" font-size="8" font-weight="600" letter-spacing="2">LESS, BUT BETTER.</text><text x="28" y="156" fill="#e8e8e4" font-size="48" font-weight="500" letter-spacing="-2">Light with</text><text x="28" y="213" fill="#e8e8e4" font-size="48" font-weight="500" letter-spacing="-2">a presence.</text><text x="30" y="255" fill="#8b8b84" font-size="11" font-weight="400" >Considered objects for everyday living.</text><rect x="30" y="286" width="141" height="36" fill="#e8e8e4" rx="3" stroke="none"/><text x="47" y="309" fill="#20211e" font-size="9" font-weight="600" >Explore the collection ↗</text><text x="30" y="393" fill="#8b8b84" font-size="8" font-weight="400" letter-spacing="1">01 / THE ARC LAMP</text><text x="30" y="412" fill="#b3b3ab" font-size="11" font-weight="400" >Designed to feel at home.</text><ellipse cx="461" cy="380" rx="112" ry="15" fill="#000" opacity=".5"/><path d="M448 195h28v174h-28Z" fill="url(#stem)"/><ellipse cx="462" cy="367" rx="65" ry="11" fill="#999890"/><ellipse cx="462" cy="362" rx="65" ry="9" fill="#c5c2b6"/><path d="M350 204a112 112 0 0 1 224 0Z" fill="url(#lamp)"/><ellipse cx="462" cy="204" rx="112" ry="13" fill="#9c9888"/><ellipse cx="462" cy="206" rx="95" ry="7" fill="#ede5c7"/></g></svg>
```

### `public/gallery/newsletter.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs></defs><rect width="640" height="440" fill="#ddc9ef"/><g font-family="Arial,Helvetica,sans-serif"><text x="30" y="36" fill="#342947" font-size="18" font-weight="700" >offscript.</text><text x="380" y="35" fill="#342947" font-size="9" font-weight="400" >Stories</text><text x="450" y="35" fill="#342947" font-size="9" font-weight="400" >Archive</text><text x="520" y="35" fill="#342947" font-size="9" font-weight="400" >Subscribe</text><path d="M24 55L616 55" stroke="#34294725" stroke-width="1" fill="none"/><text x="29" y="98" fill="#7a658d" font-size="8" font-weight="400" letter-spacing="1.5">A WEEKLY DOSE OF A DIFFERENT PERSPECTIVE</text><text x="27" y="163" fill="#342947" font-size="62" font-weight="700" letter-spacing="-3">Stay curious.</text><text x="27" y="231" fill="#342947" font-size="62" font-weight="700" letter-spacing="-3">Think bigger.</text><text x="30" y="274" fill="#7a658d" font-size="12" font-weight="400" >Ideas, stories and discoveries for a more creative life.</text><rect x="30" y="310" width="397" height="47" fill="#f3eaff" rx="6" stroke="none"/><text x="48" y="339" fill="#93849f" font-size="11" font-weight="400" >Your email address</text><rect x="315" y="316" width="106" height="35" fill="#342947" rx="4" stroke="none"/><text x="336" y="338" fill="#f1e6ff" font-size="10" font-weight="400" >Count me in ↗</text><text x="31" y="382" fill="#7a658d" font-size="8" font-weight="400" >Join 12,000+ curious minds. No noise, just the good stuff.</text><g transform="translate(530 330) rotate(-14)"><rect x="-65" y="-65" width="130" height="130" rx="10" fill="#342947"/><text x="-47" y="-33" fill="#dbc4f5" font-size="23" font-weight="700" >GOOD</text><text x="-47" y="-7" fill="#dbc4f5" font-size="23" font-weight="700" >THINGS</text><text x="-47" y="19" fill="#dbc4f5" font-size="23" font-weight="700" >AHEAD.</text><text x="33" y="48" fill="#dbc4f5" font-size="25" font-weight="400" >↗</text></g><path d="M30 409L425 409" stroke="#bba6d0" stroke-width="1" fill="none"/><text x="30" y="428" fill="#7a658d" font-size="7" font-weight="400" letter-spacing="2">READ. WONDER. REPEAT.</text></g></svg>
```

### `public/gallery/travel.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#adc2bf"/><stop offset="1" stop-color="#dbe0cc"/></linearGradient></defs><rect width="640" height="440" fill="#aebdb7"/><g font-family="Arial,Helvetica,sans-serif"><rect x="0" y="0" width="640" height="440" fill="url(#sky)" rx="0" stroke="none"/><path d="M0 248 94 117l71 84 95-155 94 151 57-92 76 104 62-130 91 163v198H0Z" fill="#798e87"/><path d="m202 143 58-97 60 96-35-18-23 13-19-17Z" fill="#e9ece2"/><path d="m488 150 61-71 37 82-36-22-16 10-13-17Z" fill="#e9ece2"/><path d="M0 330 128 224l100 115 119-136 169 151 124-111v197H0Z" fill="#405e51"/><path d="M0 384 95 345l106 46 138-49 110 43 191-45v100H0Z" fill="#223e32"/><rect x="0" y="0" width="640" height="440" fill="#14261e33" rx="0" stroke="none"/><text x="27" y="35" fill="#fff" font-size="18" font-weight="600" >elsewhere</text><text x="393" y="35" fill="#f1f3ed" font-size="9" font-weight="400" >Destinations</text><text x="478" y="35" fill="#f1f3ed" font-size="9" font-weight="400" >Our approach</text><rect x="565" y="19" width="52" height="25" fill="#ffffff22" rx="15" stroke="none"/><text x="578" y="36" fill="#fff" font-size="8" font-weight="400" >Menu</text><text x="320" y="141" fill="#f1f3ed" font-size="9" font-weight="400" text-anchor="middle" letter-spacing="3">GO A LITTLE FURTHER</text><text x="320" y="211" fill="#fff" font-size="58" font-weight="500" text-anchor="middle" letter-spacing="-2">Out of office.</text><text x="320" y="269" fill="#fff" font-size="58" font-weight="500" text-anchor="middle" letter-spacing="-2">Into the world.</text><text x="320" y="307" fill="#e4eae0" font-size="11" font-weight="400" text-anchor="middle">Extraordinary places. Unforgettable moments.</text><rect x="244" y="335" width="152" height="36" fill="#f4f4e9" rx="20" stroke="none"/><text x="264" y="358" fill="#344535" font-size="9" font-weight="600" >Find your next adventure ↗</text><text x="28" y="415" fill="#d7e3d4" font-size="8" font-weight="400" >46° 35′ N  ·  12° 09′ E</text><text x="518" y="415" fill="#d7e3d4" font-size="7" font-weight="400" letter-spacing="1">DOLOMITES, ITALY</text></g></svg>
```

## 9. Favicon

Salvar como `public/forma.svg` e usar `<link rel="icon" type="image/svg+xml" href="/forma.svg" />` no documento:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#09090b"/><path d="M20 7v26M7 20h26M11 11l18 18M11 29l18-18" stroke="#c3f88b" stroke-width="4"/></svg>
```

## 10. Verificação e entrega

Após implementar:

1. Executar o build TypeScript/produção e o lint disponíveis no projeto; corrigir os erros encontrados.
2. Conferir o layout em 1440px, 900px, 640px, 390px e 320px. Nenhuma dessas larguras deve criar rolagem horizontal.
3. Confirmar o carregamento de todas as imagens.
4. Observar as cinco colunas: as direções precisam alternar, com movimento contínuo e sem flashes, espaços vazios ou saltos na repetição.
5. Conferir se as imagens desaparecem progressivamente no topo e na base; o centro mantém a leitura da composição.
6. Confirmar a ausência do texto removido, do botão de pausa e de controles sobre a galeria.
7. Testar a alternância de tema e a abertura/fechamento do menu móvel.
8. Testar `prefers-reduced-motion`, mantendo uma galeria estática nessa configuração.
9. Confirmar que os links e CTAs levam aos destinos configurados.

Entregar o componente integrado, os arquivos de estilo e as imagens locais, com um breve exemplo de uso e o resultado da validação. Reproduzir a versão especificada, sem acrescentar novas seções à página.