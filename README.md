# Harshit Gaur — Portfolio

Personal developer portfolio built with **React 19, Vite, TypeScript, Tailwind CSS v4, and Framer Motion**, supporting dual **Light (default)** and **Dark** themes:

- **Light Mode:** Warm Cream (`#FAF4ED`), Espresso Ink (`#2A1A12`), Burnt Orange (`#B24509`), Warm Brown (`#6F5340`).
- **Dark Mode:** Deep Forest Teal (`#07191A`), Mist White (`#E4EFEC`), Terracotta (`#E8864A`), Aqua Teal (`#3FB8C0`).

## Pages & Routes

- `/` — Interactive dot-matrix hero, particle portrait, multilingual glitch name, live IST clock, reversing tool marquee, About pillars & stats, 4 featured projects, interactive approach stepper, **Now / Currently Exploring** panel, and closing exploration portals.
- `/about` — Intro over multilingual glyph matrix, interactive 3D astrolabe portrait reveal, scroll-driven **Experience** chapters (with mobile parity), **Education** ledger, **Campus & Community** spotlight cards, and **Beyond Code** mentoring gallery (WebP-optimized).
- `/projects` — Category-filterable archive (`All`, `AI/ML`, `Hardware`, `Web`) with project counts, direct code/live links, and **Grid / Sky** constellation map toggle.
- `/projects/:slug` — Detailed case study view with sticky desktop TOC, click-to-zoom SVG architecture visual, pipeline diagram, honest metrics, and challenges/fixes.
- `/resume` — Interactive digital resume with role lens switcher, proficiency-labeled skills, collapsible embedded PDF preview with mobile fallback, expandable experience/education timelines, leadership cards, and downloadable PDF (`public/Harshit-Resume.pdf`).
- `/contact` — Click-to-copy email, phone, GitHub/LinkedIn links, live IST signal, interactive Chrome Dino mini-game, and validated contact form backed by `/api/contact` (Neon Postgres + Resend) with optional Formspree fallback and prefilled `mailto:` fallback.
- `/life` — Interactive universe landing stage, 3D dotted Earth wishlist globe, Ladakh bike mini-game, deep questions, writings, poetry folio, and Spotify music preview.
- `/music` — Full curated Spotify turntable shelf.
- `*` (404) — Custom off-the-map recovery page (`noindex, nofollow`).

Press `` ` `` (backtick) anywhere outside form controls — or click `Shell (\`)` in the footer — to open the quick command shell.

## Local Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

> On Windows PowerShell where `npm.ps1` is restricted, use `npm.cmd`.

## Content Updates

- **Profile, links & experience:** `src/content/site.ts`
- **Monthly Now / Currently Exploring panel:** `src/content/now.ts`
- **Projects & case studies:** `src/content/projects.ts`
- **Skills inventory:** `src/content/skills.ts`
- **Mentoring gallery photos:** `src/content/mentoring.ts` (`public/images/mentoring/*.webp`)
- **Spotify rotation:** `src/content/music.ts`
- **Resume PDF:** `public/Harshit-Resume.pdf`

## Deployment

- **Vercel:** Configured via `vercel.json` (SPA rewrites excluding `/api/`, security headers, and immutable asset caching).
- **Netlify:** Configured via `public/_redirects` and `public/_headers`.
- **Environment variables:** See `.env.example` (`DATABASE_URL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL`, optional `VITE_FORMSPREE_URL`). Never prefix server secrets with `VITE_`.
