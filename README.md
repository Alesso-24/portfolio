# Alessandro Reyes — Mechatronics & Software Portfolio

> Editorial-style, bilingual (EN/ES) portfolio for a mechatronics engineer working at the hardware/software boundary. Built with **Astro 7**, deployed to **GitHub Pages** via GitHub Actions.

**Live site:** [alesso-24.github.io/portfolio](https://alesso-24.github.io/portfolio/)

## What's inside

| Section | Content |
|---|---|
| [Home](https://alesso-24.github.io/portfolio/) | Profile, featured work and research |
| [Kiro](https://alesso-24.github.io/portfolio/docs/produccion-electronica/practicas/proyecto-kiro/) | Custom-PCB tamagotchi: live animations, 3D board, 3D case assembly, bring-up, downloads |
| [Soldering guide](https://alesso-24.github.io/portfolio/docs/produccion-electronica/practicas/teoria-soldadura/) | Tools, THT, SMD, hot air and inspection, with our own photos and videos |
| [PCB creation](https://alesso-24.github.io/portfolio/docs/produccion-electronica/practicas/primera-placa-kicad/) | KiCad, mods, MonoFab, Multisim and Altium |

---

## Features

| Feature | Details |
|---|---|
| Bilingual (EN/ES) | CSS-based language toggle — all text, buttons, badges switch without a page reload |
| Editorial design | Cream-and-ink palette, Instrument Serif + Hanken Grotesk, generous whitespace |
| Scroll animations | GSAP + ScrollTrigger `[data-reveal]` elements, Lenis smooth scroll |
| Project pages | YouTube embeds, IEEE badges, stat grids, tech cards, image galleries — all bilingual |
| SEO | OG/Twitter cards, JSON-LD structured data, sitemap, robots.txt |
| Security | Content-Security-Policy, Referrer-Policy, Permissions-Policy headers |
| CI/CD | GitHub Actions builds and deploys on every push to `main` |
| Fully responsive | Mobile-first, tested from 320px to 1440px+; clamp() fluid sizing throughout |

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | [Astro 7](https://astro.build/) (static output, base `/portfolio/`) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com/) — CSS-first `@theme {}` block |
| React islands | [React 19](https://react.dev/) via `@astrojs/react` — Nav, Contact |
| Animations | [GSAP 3](https://gsap.com/) + ScrollTrigger + `@gsap/react` |
| 3D | [Three.js](https://threejs.org/): board and case viewers for Kiro |
| Smooth scroll | [Lenis 1.3](https://lenis.darkroom.engineering/) |
| Fonts | Instrument Serif (headings) · Hanken Grotesk (body) — self-hosted via Fontsource |
| Icons | [Lucide React](https://lucide.dev/) |
| Deployment | GitHub Actions → `gh-pages` branch → GitHub Pages |
| Node | ≥ 22 required (Astro 7 peer requirement) |

---

## Project structure

```
src/
├── components/
│   ├── layout/      Nav (React island), Footer
│   ├── sections/    Home page blocks
│   ├── docs/        Documentation blocks (steps, annotated screenshots, Kiro 3D viewers)
│   └── ui/          Shared pieces
├── layouts/         Base, ProjectLayout, DocsLayout
├── pages/
│   ├── index.astro
│   ├── project/     One page per project
│   └── docs/        Course documentation (/docs/produccion-electronica/practicas/)
├── data/            content.ts, docs.ts, docs-en.ts and the step-by-step flows
├── scripts/         kiro3d.ts (Three.js), glass effects
└── styles/          global.css, glass.css

public/
├── images/          WebP photos, screenshots and short videos
├── downloads/kiro/  Gerbers, Altium project, BOM, firmware, STL and SolidWorks files
└── kiro/lab/        Embedded animation studio

docs-source/         Original captures, working notes and methodology
.github/workflows/   ci-cd.yml
```

---

## i18n architecture

Language switching uses a **CSS attribute selector** approach — no server rendering, no React state propagation to static islands:

```css
/* global.css */
.lang-es { display: none !important; }
html[lang="es"] .lang-en { display: none !important; }
html[lang="es"] .lang-es { display: revert !important; }
```

Nav.tsx sets `document.documentElement.setAttribute('lang', 'es')` and dispatches a `lang-change` CustomEvent. Static Astro components react via CSS. The Contact.tsx React island listens for `lang-change` to update its own state.

**The choice persists across pages.** Nav saves it in `localStorage` (`lang`), and an inline script in `Base.astro`'s `<head>` applies it before first paint (no flash). Without a saved choice each page uses its own default: `/docs` is Spanish, everything else English.

**Things CSS can't switch** (`alt`, `aria-label`, `title`, the tab `<title>`) carry both versions: `data-alt-en` / `data-alt-es`, `data-aria-label-en`, `<title data-en data-es>`. A second inline script in `Base.astro` swaps them on load and on every `lang-change`.

### Documentación section (`/docs`)

Written in Spanish; English lives in a dictionary so the content data stays readable:

- `src/data/docs-en.ts`: `"texto en español exacto": "English text"`. HTML tags must match.
- `<T es="…" />` (`src/components/docs/T.astro`) renders both languages; `src/data/i18n.ts` looks the text up.
- **A missing translation fails `npm run build`** (so Spanish can never ship inside English mode). `astro dev` only warns.
- `I18N_COLLECT=1 npm run build` writes every missing string to `.i18n-missing.jsonl` (git-ignored).
- KiCad UI names are written in English with the Spanish label in parentheses (the screenshots are in Spanish).
- Editing a Spanish sentence changes its dictionary key: update `docs-en.ts` too.

---

## Liquid Glass (Apple-style glass UI)

The whole site uses a glass design system: `src/styles/glass.css` (variables + classes such as `.glass`, `.glass--read`, `.glass-lift`, `.glass-btn`), a static ambient layer behind the page, and a floating glass nav. Real `backdrop-filter` is used only on floating elements (nav, mobile menu, image viewer); everything else uses a cheap "glass look". Long text always sits on `.glass--read` (≈80 % opaque). The nav and image-viewer controls use **real refraction** (SVG `feDisplacementMap` + Snell's law, `src/scripts/glass-refract.ts`, Chromium only, with a performance governor); other browsers keep the frosted look. Falls back to solid surfaces with `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors` and browsers without `backdrop-filter`. Research, decisions, measurements and how to extend it: `docs-source/LIQUID-GLASS.md`. The nav is a dock that contracts to icons while scrolling down and expands on scroll up or hover. How the project is worked on (git flow, QA, measurement traps, conventions): `docs-source/METODOLOGIA-DE-TRABAJO.md`.

---

## Design tokens

All tokens live in `src/styles/global.css` under `@theme {}`:

| Token | Value | Usage |
|---|---|---|
| `--color-cream` | `#f3ede1` | Page background |
| `--color-cream-alt` | `#efe7d8` | Card surfaces, stat highlight |
| `--color-ink` | `#211f1a` | Primary text, headings |
| `--color-muted` | `#6f6a5f` | Secondary text, labels |
| `--color-blue` | `#2540c0` | Accent — links, stats, IEEE badges |
| `--color-orange` | `#ea6a2e` | Accent — CTAs, pull-quote border, bullet dot |

---

## Local development

**Prerequisites:** Node.js ≥ 22, npm ≥ 9

```bash
npm install
npm run dev        # http://localhost:4321/portfolio/
npm run build      # production build → dist/
npm run preview    # serve dist/ locally
npm run lint       # astro check (TypeScript)
```

---

## Deployment

Merge into `main` → GitHub Actions runs `.github/workflows/ci-cd.yml` (build, checks, Lighthouse) → publishes `dist/` to GitHub Pages → live in a few minutes.

Manual deploy is not needed and not supported (the old `gh-pages` npm script was removed).

---

## Contact

**Alessandro Reyes**
- jordi.reyes.martinez@gmail.com *(CC: jordi.reyes@iberopuebla.mx)*
- [github.com/Alesso-24](https://github.com/Alesso-24)
- [linkedin.com/in/alessandro-reyes-mtz](https://www.linkedin.com/in/alessandro-reyes-mtz)

---

## License

Open source for educational and portfolio reference purposes.  
All written content, research descriptions, and imagery © 2026 Alessandro Reyes.
