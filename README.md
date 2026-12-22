# Harshit Gaur — Constellation Portfolio

Personal portfolio website built with **React, Vite, TypeScript, Tailwind CSS v4, and Framer Motion**, following the Constellation design system (`#05070D` bg, `#0B1020` surface, `#22D3EE` cyan interactive accent, `#F5B841` amber highlight accent).

## Pages

- `/` — Hero with interactive dot matrix, particle portrait, multilingual glitch name, live IST clock, reversing tool marquee, interactive **About Me** Bento, 4 featured projects, verified counters, build workflow, and living **Now** panel.
- `/about` — Crisp intro over cursor-interactive multilingual glyph matrix, 3D astrolabe with center-lock portrait reveal, scroll-driven **Experience** chapters, scroll-animated **Education** ledger, diagonal **Campus & Community** cards with moving QR hover textures, and **Beyond Code** featuring a photo-ready mentoring gallery.
- `/life` — Dedicated placeholder page for non-work life & stories.
- `/projects` — Filterable index (`All`, `AI/ML`, `Hardware`, `Web`) plus an interactive **Grid / Sky** constellation map toggle.
- `/projects/:slug` — Structured case study template with reading progress bar, sticky desktop TOC, click-to-zoom SVG visual, pipeline flow diagram, honest metrics, and challenges/fixes.
- `/skills` — Grouped skill inventory with proficiency tags and direct project/experience proof links (no percentage bars).
- `/resume` — Embedded PDF viewer (`public/Harshit-Resume.pdf`) with mobile-friendly fallback summary & download buttons.
- `/contact` — Click-to-copy email, links, validated contact form with honeypot (`VITE_FORMSPREE_URL` optional, defaults cleanly to prefilled `mailto:`).
- `*` (404) — Drifting amber star "You drifted off the map" page.

Press `` ` `` (backtick) anywhere outside an input field — or click `Shell (\`)` in the footer — to open the hidden constellation shell.

## Quick Local Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

> On Windows PowerShell where `npm.ps1` is blocked by execution policy, use `npm.cmd`.

## Easy Content Updates

All editable content lives in `src/content/`:

- **Monthly status & Now panel:** `src/content/now.ts`
- **Profile, email, links & headshot:** `src/content/site.ts` (drop your square photo at `public/images/harshit.jpg` and set `photoPath: '/images/harshit.jpg'`)
- **Projects & case studies:** `src/content/projects.ts`
- **Mentoring gallery slides:** `src/content/mentoring.ts` (drop photos into `public/images/mentoring/`)
- **Skills & proof links:** `src/content/skills.ts`
- **Resume PDF:** replace `public/Harshit-Resume.pdf`

## Deployment

- **Vercel:** import repo — `vercel.json` handles SPA routing rewrites automatically.
- **Netlify:** publish `dist/` — `public/_redirects` handles SPA routing rewrites automatically.
- Optional env var: set `VITE_FORMSPREE_URL` to enable direct inbox delivery on `/contact`.
