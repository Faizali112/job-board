# HireBase — Modern Job Board

A fully functional, polished job board built with **Next.js 16 (App Router)**, **TypeScript** and **Tailwind CSS v4**, deployed to **Vercel** through a **GitHub Actions CI/CD pipeline**.

**Live demo:** _add your Vercel URL here_
**Documentation:** [DOCUMENTATION.md](./DOCUMENTATION.md)

---

## Highlights

- 🔍 **Instant search** across title, company, skills and description, with live relevance ranking
- 🎛️ **Faceted filters** — job type, workplace (remote/hybrid/on-site), experience level and a minimum-salary slider, each with live result counts
- 📄 **Rich job detail pages** — responsibilities, requirements, benefits, key facts grid, share button and similar-job recommendations
- 📝 **Apply flow** — validated application form (name, email, phone, resume share-link, cover letter) with success state and per-job "Applied" status; applications land in Supabase
- 🗄️ **Supabase backend** — jobs and applications live in Postgres with RLS (public read/insert for jobs, insert-only for applications)
- 🔖 **Saved jobs** — one-tap bookmarking, persisted in the browser, with a live count badge in the navbar
- ➕ **Post a job** — full posting form with validation; new listings appear on the board immediately
- 🎯 **Personal match scores** — save or apply to jobs and every card grows an animated match ring, computed client-side from your skill/level/workplace/salary preferences
- 🎬 **Animated page transitions** — View Transitions API: pages fade/rise between routes, company logos morph from card to detail page
- ⌨️ **Command palette** — Ctrl/⌘+K fuzzy search from anywhere, full keyboard navigation
- 🎉 **Confetti** on successful application (dependency-free canvas animation)
- ✨ **Playful micro-interactions** — typewriter hero, count-up stats, cursor-spotlight cards with 3D tilt, trending skill chips, staggered entrances, skeleton loaders, toasts
- 🌗 **Dark mode** — system-aware with manual toggle, no flash on load
- 📱 **Fully responsive** — bottom-sheet filters and hamburger menu on mobile
- ♿ **Accessible** — semantic landmarks, ARIA labels, keyboard-friendly dialogs, `prefers-reduced-motion` support

## Tech stack

| Layer      | Choice                          |
| ---------- | ------------------------------- |
| Framework  | Next.js 16 (App Router)         |
| Language   | TypeScript (strict)             |
| Styling    | Tailwind CSS v4                 |
| Icons      | lucide-react                    |
| State      | React Context + Supabase (localStorage fallback) |
| Database   | Supabase (Postgres + RLS)       |
| CI/CD      | GitHub Actions → Vercel         |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npx tsc --noEmit   # typecheck
```

## Deployment (CI/CD)

Every push to `main` runs the pipeline in [`.github/workflows/ci-cd.yml`](./.github/workflows/ci-cd.yml):

1. **Quality gate** — install, ESLint, TypeScript check, production build
2. **Deploy** — Vercel CLI pulls project settings, builds, and deploys
   - Pull requests get a **preview URL**
   - Pushes to `main` go to **production**

Setup requires three repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Full instructions in [DOCUMENTATION.md](./DOCUMENTATION.md#cicd-pipeline).

## Project structure

```
src/
├── app/                    # Routes (App Router)
│   ├── page.tsx            # Home: hero + search + filters + listings
│   ├── jobs/[id]/          # Job detail (static params + client lookup)
│   ├── saved/              # Bookmarked jobs
│   ├── applications/       # Submitted applications tracker
│   ├── post-job/           # Job posting form
│   └── layout.tsx          # Root layout, theme init, providers
├── components/             # UI components (Navbar, JobCard, ApplyModal…)
└── lib/                    # Types, seed data, store (Context), utils
```

## Notes

- Jobs live in Supabase Postgres — add or edit them in the Table Editor and they appear on the site. Applications (with resume share-links) land in the `applications` table; see [DOCUMENTATION.md](./DOCUMENTATION.md#supabase-setup) for setup.
- Built as part of a hiring assessment using AI-assisted development (Claude Code).
