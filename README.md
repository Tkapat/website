# infinityx

> Personal portfolio of **Tirthadeep Kapat** — computer science student, software developer, space-technology enthusiast and hyper-realistic sketch artist.
> Live at **[tkapat.xyz](https://tkapat.xyz)**.

`infinityx` is a dark, cosmic, glassmorphic Next.js portfolio. It presents three worlds — **Computer Science**, **Space Science** and **Sketch/Painting** — alongside detailed project write-ups, a publication page and a minimal contact page.

---

## Concept

The site is built as a calm, cinematic HUD floating over a living WebGL backdrop:

- **Backdrop:** one persistent ReactBits `LiquidChrome` canvas. On the home page its tint morphs with the pager — amber for Computer Science, deep royal blue for Space Science, dark silver for Sketch/Painting — while the HUD ink shifts with it. The gallery shares the Sketch/Painting dark-silver backdrop, other routes tint the chrome (blue on projects, violet on publications) and `/contact` cross-fades to a ReactBits `Prism`. No background videos.
- **Surfaces:** frosted “liquid glass” panels. The nav is an SVG glass pill whose items are individual liquid-glass chips with a 3D bevel and a gliding specular sheen; large panels use the cheaper `.glass-lite` CSS glass.
- **Typography:** Casko Luxury (local display font for landing titles such as Computer/Space/Sketch and page headings), Instrument Serif (replaces JetBrains Mono for labels/details), Poiret One, Ubuntu 300/400/500/700, Leckerli One accents, and Audiowide kept only for the landing-page year widget.
- **Motion:** GSAP + `@gsap/react` for scoped, auto-cleaned animations; Framer Motion for enter/exit/layout transitions. ReactBits-style `ShinyText` and `SpotlightCard` add ambient polish. All motion respects `prefers-reduced-motion`.
- **Accent:** white on black with a single warm accent, `#FFAE0B`.
- **Layout:** name top-left, clock top-right, vertical outlined YEAR stamp, rotated quote bottom-left, floating glass nav bottom-center. The home page cycles three sections with wheel/touch/keyboard paging.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js `16.1.1` (App Router, TypeScript) |
| UI | React `19.2.3`, Tailwind CSS v4, `tw-animate-css` |
| Animation | `gsap` `3.14`, `@gsap/react`, `framer-motion` `12` |
| Icons | `react-icons` |
| Utilities | `clsx`, `tailwind-merge` (`lib/utils.ts`) |
| Package manager | pnpm |

---

## Routes

| Route | Type | Purpose |
|---|---|---|
| `/` | client page | Home HUD with loading screen and the 3-section pager |
| `/projects` | server page + client list | Paged project showcase (desktop) / vertical list (mobile) |
| `/projects/[slug]` | SSG detail | Objective, how it works, technologies, hardware, working proof |
| `/publications` | server page | Research list |
| `/publications/[slug]` | SSG detail | Title, authors, abstract, published-in, achievements, JSON-LD |
| `/contact` | server page + client grid | Email (copy button), LinkedIn, GitHub, Instagram |
| `/gallery` | server page + client gallery | Pinterest-style masonry sketch/painting gallery with animated viewer |
| `/Projects` | proxy redirect | Legacy URL → `/projects` (308) |

Each page exports its own metadata; the root layout provides defaults, Open Graph/Twitter metadata and the viewport export.

---

## Project Structure

```
website/
├── app/
│   ├── layout.tsx                 # Metadata, viewport, fonts, SiteNav, cursor glow
│   ├── template.tsx               # Page transition (fade + rise + blur)
│   ├── page.tsx                   # Home HUD
│   ├── globals.css                # Theme tokens, glass-lite, keyframes, scrollbar
│   ├── fonts.ts                   # Google + local Casko fonts (display: swap)
│   ├── projects/
│   │   ├── page.tsx               # Projects list (metadata)
│   │   └── [slug]/
│   │       ├── page.tsx           # SSG project detail + metadata
│   │       └── ProjectView.tsx    # Detail layout + media lightbox
│   ├── publications/
│   │   ├── page.tsx               # Publication list
│   │   └── [slug]/page.tsx        # Publication detail + JSON-LD
│   ├── contact/page.tsx           # Contact page
│   ├── gallery/page.tsx           # Sketch / painting gallery
│   └── components/
│       ├── GalleryGrid.tsx        # Masonry grid + shared-layout viewer + image shields
│       ├── SiteBackground.tsx     # Persistent LiquidChrome / Prism backdrop
│       ├── SiteNav.tsx            # Shared bottom nav + About modal state
│       ├── sidebar.tsx            # Frosted pill nav with sliding highlight
│       ├── about.tsx              # About modal
│       ├── loadingPage.tsx        # Fast first-visit loader
│       ├── circle.tsx             # Progress ring
│       ├── SectionLayout.tsx      # 3-section home pager + dots
│       ├── ProjectsList.tsx       # Project cards, category filters, desktop pager
│       ├── reactbits/             # Vendored LiquidChrome + Prism shaders
│       ├── CursorGlow.tsx         # Desktop cursor glow
│       ├── TiltCard.tsx           # Cursor-tracking 3D project-card tilt + glare (desktop only)
│       ├── Reveal.tsx             # ScrollTrigger fade-up wrapper
│       ├── SplitTitle.tsx         # Masked char title reveal
│       ├── ShinyText.tsx          # Sweeping label highlight
│       ├── SpotlightCard.tsx      # Cursor-following radial glow
│       ├── GlassBase.tsx          # Shared liquid-glass engine
│       ├── GlassSurface.tsx       # Glass wrapper (pill/clock)
│       ├── GlassElements.tsx      # Glass wrapper (buttons/chips)
│       ├── GlassSurface.css       # Glass CSS + browser fallbacks
│       ├── Animations.tsx         # GSAP wrapper components
│       ├── animtions.ts           # SplitText / rotate / slide functions
│       ├── time.tsx               # Live IST clock
│       ├── yearWidget.tsx         # Outlined YEAR stamp
│       ├── quote.tsx              # Rotated “exploring life & Universe”
│       ├── infobox.tsx            # Thin-border content primitive
│       └── photobox.tsx           # Circular avatar frame (uses /tirtha.svg)
├── data/
│   ├── types.ts                   # Project / Publication / Contact / Painting types
│   ├── projects.ts                # palmPC, Radscope
│   ├── publications.ts            # DeepSafe-Triage
│   ├── paintings.ts               # 12 gallery entries, dimensions and blur previews
│   └── contact.ts                 # Email, LinkedIn, GitHub, Instagram
├── hooks/
│   └── usePager.ts                # Wheel/touch/keyboard pager with ref lock
├── lib/utils.ts                   # cn()
├── public/
│   ├── projects/*/cover.svg       # Project covers
│   ├── paintings/*-sm.webp        # Optimised grid previews
│   ├── paintings/*-lg.webp        # Optimised viewer versions
│   └── tirtha.svg                 # Avatar placeholder
├── collection/paintings/          # Original scans (never served directly)
├── proxy.ts                       # /Projects -> /projects redirect
├── next.config.ts
├── CNAME                          # tkapat.xyz
└── pnpm-workspace.yaml            # allowBuilds: sharp, unrs-resolver
```

---

## Content Model

All content lives in `/data`, so adding an entry requires no component changes.

### Project

```ts
{
  slug, name, tagline, objective,
  type: "personal" | "university-group" | "faculty-guided",
  categories: ("computer" | "space")[],
  guide?, teamSize?, year?,
  howItWorks: string[],
  technologies: { name, usedFor }[],
  hardware?: { name, usedFor }[],
  proof: { repo?, live?, media: { type, src, alt, caption? }[] },
  cover
}
```

Current entries:

- **palmPC** — local-first Android ↔ Linux file space with pinned mTLS, resumable transfers, drag-and-drop and on-device PDF merging. Categories: Computer Science. Repo: `github.com/Tkapat/palmPC`.
- **Radscope** — Tauri/React radio-telescope control deck for an ESP32 dual-axis mount, with astronomy math, BLE provisioning, WebSocket telemetry and a Three.js sky map. Categories: Computer Science, Space Science. Repo: `github.com/Tkapat/radscope`.

DeepSafe-Triage lives under `/publications` only — it is a research publication, not a space project.

### Publication

```ts
{ slug, title, authors: { name, linkedin? }[], abstract, publishedIn, achievements: string[], link?, year? }
```

Current entry: **DeepSafe-Triage: Multi-Task Deep Learning for Clinical Triage and Response Safety** (Chapter 19, 2026) — multi-task healthcare dialogue safety with PubMedBERT, 21.43% emergency false-negative rate.

### Contact

Exactly four items: Email (`tirthadeepkapat06@gmail.com`, copy button), LinkedIn, GitHub and Instagram. No forms or backend.

### Gallery

```ts
{ slug, title?, width, height, blur }
```

12 pieces sourced from `collection/paintings` and served as pre-optimised `public/paintings/<slug>-sm.webp` (masonry grid) and `<slug>-lg.webp` (viewer). Titles are optional. The grid is pure CSS columns; the viewer uses Framer Motion shared-layout morphing, keyboard/swipe navigation, scroll lock and focus restore. Images are rendered behind a `.art-protected` shield (`pointer-events: none`, `user-select: none`, `-webkit-touch-callout: none`), context menus/drag-save are prevented, and original scans are never exposed — best-effort deterrents, since browsers cannot be stopped from taking screenshots or using DevTools.

---

## Theme & Glass System

### Theme

- `app/globals.css` defines Tailwind v4 `@theme inline` tokens (shadcn-style `--background`, `--foreground`, `--primary`, `--border`, charts, sidebar) in light and `.dark` `oklch` values.
- The rendered site is intentionally black/white with `#FFAE0B` as the only accent.
- Custom classes: `.body`, `.custom-scrollbar`, `.axnbutton`, `.animate-pop`, `.animate-popclose`, `.glass-lite`, `.shiny-text`, `.spotlight-card`, `.hover-lift`.
- Page titles size themselves per route; no global `h1` font-size override.

### Liquid Glass (`GlassBase`)

- Generates a dynamic SVG displacement map sized to the element and applies it as `backdrop-filter: url(#filterId)`.
- Per-channel `feDisplacementMap` (R/G/B), `feColorMatrix`, screen `feBlend`, `feGaussianBlur`.
- Uses `useId()` (sanitized) for filter IDs and `memo` for reuse.
- **Performance gating:** SVG filter path only when Chromium, element area ≤ 120,000 px², fine pointer (not mobile), motion allowed, and the element is in the viewport (`IntersectionObserver`).
- `ResizeObserver` is debounced 150ms and only regenerates when size changes by more than 4px.
- Safari/Firefox, touch devices and large elements use `.glass-surface--fallback` (`backdrop-filter: blur() saturate()`).
- Large panels use `.glass-lite`; small elements use `GlassSurface` / `GlassElements`.

---

## Animation

- **Page transitions:** `app/template.tsx` — content fades in while a black veil lifts off the persistent WebGL background.
- **Backdrop:** `SiteBackground` keeps LiquidChrome mounted across routes. Palette/material changes (sRGB tint, speed, amplitude, roughness, exposure, contrast, brightness, saturation) are eased inside the existing render loop, so the fluid motion never restarts or snaps; Sketch's silver grade is applied as shader uniforms instead of a CSS filter transition, and the bloom colour cross-fades through a masked solid layer. The home HUD reads matching `--home-*` colour variables, and `/contact` cross-fades to Prism.
- **Home pager:** `usePager` binds wheel/touch/keyboard once; ref-based 1s lock; dots + keyboard arrows.
- **Gallery viewer:** shared-layout image opens from the clicked card; cross-fades when stepping with arrows/swipe; Escape closes and restores focus/scroll.
- **Text:** GSAP `SplitText` char reveals (`AnimFromStart`, `AnimFromEnd`, `AnimLine`, `SplitTitle`), plus `ShinyText` sweeps.
- **Scroll:** `.reveal` sections fade up once via `ScrollTrigger` (`Reveal`).
- **Hover:** arrow rotate, cursor-tracking 3D project-card tilt (up to 10° each axis with a moving specular glare and shifted shadow, desktop only), cursor-following `SpotlightCard` glow, sliding nav highlight, and nav chips that lift, brighten and sweep a glass glint on hover/press.
- **Ambient:** desktop cursor glow.
- **Loader:** waits for `document.fonts.ready` (capped at 700ms) with a 420ms minimum, animates 0→100 with GSAP, then fades/scales out. It plays fully once per session and exits almost instantly afterwards.
- **Reduced motion:** GSAP motion is wrapped in `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`, layout springs collapse to instant, and CSS animations are disabled.

---

## Performance Notes

- The background is a single WebGL canvas capped at DPR 1.5; the Prism runs at half resolution and only mounts on `/contact`.
- LiquidChrome pauses on hidden tabs and when scrolled out of view; the shader code uses low-frequency noise instead of textures.
- SVG glass is limited to small, visible, fine-pointer elements: the clock and the single nav pill. Nav items are cheap CSS liquid-glass chips and panels use `.glass-lite`.
- Projects use a normal vertical card list below 768px; wheel hijacking is disabled on mobile.
- Gallery uses 900px WebP grid previews lazy-loaded per card (~0.9 MB total) and only loads the 1800px viewer version on click; inline blur previews avoid flashes. Project covers/avatar stay under 30 KB; original painting scans remain outside `public/`.

---

## Getting Started

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build
pnpm start
pnpm lint
```

`pnpm-workspace.yaml` allows the native build scripts for `sharp` and `unrs-resolver`:

```yaml
packages:
  - .
allowBuilds:
  sharp: true
  unrs-resolver: true
```

---

## Adding Content

1. **Project:** add an object to `data/projects.ts` (slug, copy, technologies, proof, cover). The list, detail route, static params and metadata pick it up automatically.
2. **Publication:** add an object to `data/publications.ts`. Author names with `linkedin` become links.
3. **Contact:** edit `data/contact.ts`.
4. **Gallery:** drop new paintings into `collection/paintings`, generate `-sm.webp` / `-lg.webp` derivatives under `public/paintings`, and add matching entries to `data/paintings.ts`.
5. **Media:** put project images in `public/projects/<slug>/` and reference them from `proof.media`; the detail page provides an image/video lightbox.

---

## Deployment

- Custom domain `tkapat.xyz` via `CNAME`.
- Deployed to Vercel/Node (dynamic routes and proxy redirect are supported).
- `pnpm build` generates static pages for both projects and the publication.
