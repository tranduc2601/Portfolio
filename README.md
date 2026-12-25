# Orbital Portfolio

Personal engineering portfolio built with Next.js App Router, React, TypeScript, Tailwind CSS, and Three.js / React Three Fiber. All portfolio views and machine-readable endpoints are generated from a single validated content source.

## Architecture Overview

```
Single Source of Truth (SSOT)
  src/content/portfolio.data.ts
  src/content/projects/*.json + index.ts
  src/content/project-loader.ts & portfolio.validator.ts
        │
        ├──► Orbital 3D Scene      (src/components/orbital/ + src/lib/orbit-layout.ts)
        ├──► Semantic HTML Views   (src/app/page.tsx + src/app/projects/[slug]/page.tsx)
        ├──► /llms.txt Endpoint    (src/app/llms.txt/route.ts + src/lib/llms.ts)
        └──► JSON-LD Graph         (src/app/layout.tsx + src/lib/structured-data.ts)
```

- **SSOT & Validation**: Profile metadata and project records live in `src/content/`. `loadRegisteredProjects()` parses and validates each project JSON, enforces unique IDs/slugs and `https:`-only URLs, and computes default Auto-Orbit parameters when `orbit` is omitted. `assertValidPortfolioData()` guards rendering against malformed content.
- **Multi-Surface Output**: Updating project data automatically keeps the 3D orbital layout, semantic HTML pages, `/llms.txt`, sitemap, and embedded JSON-LD structured data in sync.
- **Adding Projects**: See [`docs/ADDING-PROJECTS.md`](./docs/ADDING-PROJECTS.md) for the step-by-step workflow and JSON template.

## Verified Stack Versions

Versions verified from `package.json`:

| Package | Version | Role |
| --- | --- | --- |
| `next` | `16.5.3` | App Router framework (`cacheComponents`, `partialPrefetching`) |
| `react` / `react-dom` | `19.3.1` | UI runtime |
| `typescript` | `^5` | Static typing |
| `tailwindcss` / `@tailwindcss/turbopack` | `4.3.3` | Utility styling with Turbopack loader |
| `three` / `@types/three` | `^0.188.0` | WebGL 3D engine |
| `@react-three/fiber` | `^9.8.2` | React renderer for Three.js |
| `@react-three/drei` | `^10.7.9` | R3F helpers and abstractions |
| `gsap` | `^3.15.1` | Motion choreography |
| `lenis` | `^1.3.32` | Smooth scrolling |
| `vitest` | `^5.1.2` | Unit and route testing |
| `eslint` / `eslint-config-next` | `^10` / `16.5.3` | Linting |

## Local Development (Windows PowerShell)

Run commands from the `repo/` directory using `npm.cmd`:

```powershell
# Start the local development server
npm.cmd run dev

# Run the Vitest test suite
npm.cmd run test

# Run ESLint
npm.cmd run lint

# Create a production build
npm.cmd run build

# Start the production server after building
npm.cmd run start
```

## Routes

| Route | Source | Description |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Home page with profile summary and project directory |
| `/projects/[slug]` | `src/app/projects/[slug]/page.tsx` | Detailed project case study page |
| `/llms.txt` | `src/app/llms.txt/route.ts` | Plain-text portfolio summary (`text/plain; charset=utf-8`) for LLM crawlers |
| `/robots.txt` | `src/app/robots.ts` | Crawler directives |
| `/sitemap.xml` | `src/app/sitemap.ts` | XML sitemap generated from portfolio routes |

## Security & Accessibility Guardrails

### Security
- **HTTP Security Headers (`next.config.ts`)**: Applied across `/:path*`, including:
  - `Content-Security-Policy`: `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests` (with `'unsafe-inline'` scoped to Next.js static hydration scripts/styles and `data:`/`blob:` for images).
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Safe Structured Data**: JSON-LD payloads in `src/app/layout.tsx` are serialized through `serializeJsonLdSafe()` before injection.
- **Strict Content Validation**: Project links (`repo`, `live`, `caseStudy`) only accept valid `https:` URLs; invalid protocols or malformed schemas fail validation early.

### Accessibility
- **Semantic HTML First**: Core content renders as standard semantic landmarks (`<main>`, `<header>`, `<nav>`, `<section>`, `<article>`) with `<html lang="en">` and descriptive `aria-label` / `aria-labelledby` attributes.
- **DOM & Keyboard Parity**: Every project accessible in the 3D orbital interface is also exposed through semantic links and dedicated `/projects/[slug]` routes so screen readers, keyboard users, and non-WebGL clients have full access to all portfolio content.
