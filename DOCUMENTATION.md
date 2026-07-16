# HireBase — Feature Documentation

> AI-generated documentation for the HireBase job board, covering every feature, the architecture behind it, and the CI/CD pipeline.

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
  - [1. Job listings](#1-job-listings)
  - [2. Search](#2-search)
  - [3. Filters](#3-filters)
  - [4. Sorting](#4-sorting)
  - [5. Job detail page](#5-job-detail-page)
  - [6. Apply flow](#6-apply-flow)
  - [7. Saved jobs](#7-saved-jobs)
  - [8. My applications](#8-my-applications)
  - [9. Post a job](#9-post-a-job)
  - [10. Dark mode](#10-dark-mode)
  - [11. Responsive design](#11-responsive-design)
  - [12. Accessibility](#12-accessibility)
  - [13. Micro-interactions & polish](#13-micro-interactions--polish)
- [Data model](#data-model)
- [State management & persistence](#state-management--persistence)
- [CI/CD pipeline](#cicd-pipeline)
- [Local development](#local-development)
- [Design decisions & trade-offs](#design-decisions--trade-offs)

---

## Overview

HireBase is a client-rich job board. It ships with 24 realistic seeded roles across 12 fictional companies and supports the full candidate journey — discover → filter → read → save → apply → track — plus the employer side (posting a job). Jobs and applications persist in Supabase when configured; the site falls back to bundled demo data otherwise.

**Routes**

| Route           | Purpose                                    |
| --------------- | ------------------------------------------ |
| `/`             | Hero, search, filters, job listings        |
| `/jobs/[id]`    | Full job detail + apply modal              |
| `/saved`        | Bookmarked jobs                            |
| `/applications` | Submitted applications tracker             |
| `/post-job`     | Employer job-posting form                  |
| (404)           | Custom not-found page                      |

## Architecture

```
┌──────────────────────────────────────────────────────┐
│ RootLayout (server)                                  │
│  • inline theme-init script (no dark-mode flash)     │
│  • ToastProvider (client) — global notifications     │
│  • JobsProvider (client) — jobs + saves + apps       │
│  ┌───────────────────────────────────────────────┐   │
│  │ Navbar · page content · Footer                │   │
│  └───────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘

src/lib/
  types.ts    — Job, Application, Filters interfaces
  data.ts     — 24 seeded jobs (dates generated relative to "now")
  store.tsx   — JobsProvider: single source of truth
  utils.ts    — salary/date formatting, slugs, initials

src/components/ — presentational + interactive UI pieces
```

- **Server components** render static shells and metadata (SEO titles per job via `generateMetadata`).
- **Client components** handle everything stateful. The job detail route uses `generateStaticParams` for the 24 seed jobs and falls back to a client-side lookup so **user-posted jobs get working detail pages too**.

## Features

### 1. Job listings

Each job card shows: a company-coloured accent rail, company avatar (deterministic gradient from a per-company hue — no image assets needed), title, company, location, salary chip tinted in the company colour, applicant count, posting recency, job-type and workplace badges, and up to three skill tags.

- **Personal match score** — once you save or apply to at least one job, every card grows an animated **match ring (35–99)** computed client-side from your demonstrated taste: skill overlap (45%), experience level (20%), workplace style (15%), salary trajectory (10%), location affinity (10%). Green ≥80, indigo ≥60. Pure client-side logic in `src/lib/match.ts` — no network calls, updates live as you save/apply.
- **Featured jobs** get an indigo ring + amber corner glow and float to the top of any sort order.
- **New jobs** (posted < 3 days ago) get a pulsing "New" badge. Seed dates are generated relative to the current date, so the board always looks fresh.
- **Hot jobs** (100+ applicants) show a flame badge on the logo.
- **Applied jobs** show a green ✓ Applied badge so candidates never double-apply.
- Hover: cursor-following glow in the company's colour, 3D tilt, title underline in company colour, and a "View role →" call-to-action slides in.
- Cards animate in with a staggered fade-up; the stagger re-runs when filters change.

Implementation: `src/components/JobCard.tsx`, list orchestration in `src/components/JobBoard.tsx`.

### 2. Search

Two-field search bar (keyword + location) floating over the hero edge.

- Keyword matches **title, company, tags, and description** — weighted (title 4, company 3, tags 2, description 1) so relevance sorting is meaningful.
- Location matches the location string; typing "remote" also matches all Remote-workplace jobs regardless of city.
- Search is instant (state-driven, no debounce needed at this data size) and each field has a one-tap clear button.
- Starting a keyword search automatically switches sorting to **Most relevant** (only if the user hasn't chosen another sort).

Implementation: `SearchBar.tsx`, `relevance()` and `applyFilters()` in `JobBoard.tsx`.

### 3. Filters

Sidebar on desktop, bottom-sheet drawer on mobile — built as **tactile pill chips**, not checkboxes:

- **Job type** — Full-time / Part-time / Contract / Internship (each with its own icon)
- **Workplace** — Remote / Hybrid / On-site
- **Experience** — Entry / Mid / Senior / Lead
- **Minimum salary** — 0–50 LPA gradient-fill slider with a springy custom thumb

Details that matter:

- Chips animate: hover lift + icon wiggle, press-scale on tap, solid indigo when active.
- Every chip shows a **live count** of matching jobs, computed against the current search text; zero-count chips disable themselves.
- **Active filters appear as removable chips above the results** — tap to remove one (icon rotates on hover, turns red), or "Clear all".
- A **Reset** link (spinning icon on hover) clears filters but keeps your search text.
- The mobile drawer's confirm button shows the result count before you close it ("Show 7 jobs").
- The mobile Filters button shows an active-filter count badge.

Implementation: `FilterPanel.tsx`, chips + counts in `JobBoard.tsx`.

### 4. Sorting

Four options: **Newest first** (default), **Most relevant** (query-weighted), **Salary: high to low**, **Salary: low to high**. Featured jobs always surface first within the chosen order.

### 5. Job detail page

- Header card: large avatar, badges, title, six-fact grid (location, salary, experience, posted, applicants, company).
- Actions: **Apply now**, **Save**, **Share** (uses the native Web Share API on mobile, clipboard + toast fallback on desktop).
- Body: role description, "What you'll do", "What we're looking for", "Benefits & perks" — each with icon headers and check-marked lists — plus the full skill tag set.
- **Similar jobs**: up to three roles matching by company or overlapping skills.
- If already applied, the Apply button is replaced with a "Application submitted" state.
- Unknown ids render a friendly "Job not found" screen (not a crash).

Implementation: `src/app/jobs/[id]/page.tsx` (static params + per-job metadata) and `JobDetail.tsx`.

### 6. Apply flow

Modal application form with client-side validation:

| Field        | Rule                                   |
| ------------ | -------------------------------------- |
| Full name    | ≥ 2 characters                         |
| Email        | Valid email format                     |
| Phone        | 8–15 digits, `+` allowed               |
| Resume       | Required; https share link (Google Drive / Dropbox) |
| Cover letter | Optional, 1000-char limit with counter |

- Errors appear inline under each field with red styling; the form never submits silently.
- Submit shows a spinner (simulated latency), then a success screen, then a toast.
- The application is stored locally; the job is marked Applied everywhere (cards, detail page) and appears in **My applications**.
- Modal closes on Escape or backdrop click; background scroll is locked. The resume travels as a share link, so no file storage is needed anywhere in the stack.

Implementation: `ApplyModal.tsx`.

### 7. Saved jobs

- Bookmark icon on every card and a Save button on detail pages; state toggles instantly with a toast.
- The navbar "Saved" link shows a live count badge.
- `/saved` lists all bookmarks with the same rich cards, plus a friendly empty state.

### 8. My applications

`/applications` lists every submitted application — role, company, time applied, attached resume name, and a "Submitted" status pill — sorted newest first, with an empty state that links back to the board.

### 9. Post a job

Two-section form (Basics / Details) that publishes straight to the board:

- Required: title, company, location, salary range (max validated ≥ min), description (≥ 40 chars), ≥ 2 responsibilities, ≥ 2 requirements.
- Optional: comma-separated skills (capped at 6), benefits.
- List fields accept one item per line and tolerate `-`/`•` bullets.
- Slug-style ids are generated from title + company with collision handling; the company avatar hue is derived deterministically from the company name.
- On publish you are redirected to the new job's live detail page with a success toast. New listings sort to the top ("Newest first") and carry a "New" badge.

Implementation: `src/app/post-job/PostJobClient.tsx`.

### 10. Dark mode

- Class-based theme (`.dark` on `<html>`) with a toggle in the navbar.
- Respects `prefers-color-scheme` on first visit; explicit choices persist in `localStorage`.
- An inline script in `<head>` applies the theme **before first paint** — no white flash on reload in dark mode.
- Every component is styled for both themes, including shadows, rings and gradients.

Implementation: `themeInitScript` in `layout.tsx`, `ThemeToggle.tsx`.

### 11. Responsive design

- **Mobile**: hamburger nav, bottom-sheet filter drawer, single-column cards, stacked search fields, full-width sticky actions.
- **Tablet/desktop**: two-column layout with a sticky filter sidebar, inline nav with active-link indicator.
- Layouts are fluid between breakpoints; long titles truncate gracefully.

### 12. Accessibility

- Semantic landmarks (`header`, `main`, `nav`, `footer`, `section`, `fieldset/legend`).
- Icon-only buttons all carry `aria-label`; toggles carry `aria-pressed`; menus carry `aria-expanded`.
- Modals use `role="dialog"` + `aria-modal`, close on Escape, and move focus into the form.
- Result counts are announced via `aria-live="polite"`; toasts also use a polite live region.
- Form errors are tied to fields with `aria-invalid` and visible text (not colour alone).
- `prefers-reduced-motion` disables all animations globally.

### 13. Micro-interactions & polish

- **Ambient particle constellation** — a fixed full-page canvas of softly drifting dots linked by faint lines; dots near the cursor connect to it. Density scales with viewport (capped at 90 particles), it pauses when the tab is hidden, adapts colour to light/dark theme per frame, and is disabled under `prefers-reduced-motion` (`ParticleField.tsx`).
- **Animated page transitions (View Transitions API)** — every route change animates: the old page fades and drifts up while the new page rises in (`src/app/template.tsx` + React's `<ViewTransition>`; enabled via `experimental.viewTransition`). The navbar is pinned with a named view-transition so it stays still as content moves.
- **Shared-element morph** — the company logo physically morphs from the job card into the larger logo on the detail page (same `logo-<id>` transition name on both), with a subtle mid-flight blur. Browsers without the View Transitions API just navigate normally.
- **Command palette (Ctrl/⌘+K)** — fuzzy job search from anywhere: weighted matching across title/company/location/skills, full keyboard navigation (↑↓ + Enter), also opens from a navbar button. `CommandPalette.tsx`.
- **Confetti celebration** — a dependency-free canvas confetti burst fires when an application is submitted (`Confetti.tsx`); skipped under `prefers-reduced-motion`.
- **Typewriter hero headline** — cycles through phrases with a blinking caret (`motion.tsx`).
- **Trending skill chips** — one tap fills the search (custom `hirebase:search` event) and smooth-scrolls to results.
- **Spotlight cards** — job cards track the cursor with a radial glow plus a subtle 3D tilt (CSS variables + perspective transform).
- **Bookmark pop** — springy scale-and-tilt animation when saving a job.
- Floating gradient orbs and a gradient headline in the hero.
- Staggered fade-up entrance for cards; active-press scale on buttons.
- Skeleton shimmer loaders during hydration (never a blank screen or hydration mismatch).
- Toast notifications for save/unsave, share-link copy, publish and apply events.
- Empty states for zero search results, no saved jobs, and no applications — each with a clear next action.
- Pulsing dot on "New" badges; animated count badge on the Saved nav link.
- Every animation honours `prefers-reduced-motion`.

## Data model

```ts
interface Job {
  id: string;            // slug, e.g. "senior-frontend-engineer-technova"
  title: string;
  company: string;
  location: string;
  workplace: "Remote" | "Hybrid" | "On-site";
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  experience: "Entry" | "Mid" | "Senior" | "Lead";
  salaryMin: number;     // ₹ lakhs per annum
  salaryMax: number;
  tags: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  postedAt: string;      // ISO date
  featured?: boolean;
  applicants: number;
  logoHue: number;       // 0–360, drives the avatar gradient
}

interface Application {
  jobId: string;
  name: string;
  email: string;
  phone: string;
  coverLetter: string;
  resumeUrl: string;     // shareable link (Google Drive / Dropbox) — no file storage needed
  submittedAt: string;
}
```

## State management & persistence

A single `JobsProvider` (React Context) is the source of truth. **All job data lives in Supabase** — the `jobs` table is fetched on load (newest first), posting a job inserts a row visible to every visitor, and applications insert into the `applications` table with the candidate's **resume as a shareable link** (Google Drive / Dropbox — no file storage needed).

Row Level Security: jobs are publicly readable and insertable; applications are **insert-only** for the public — no select policy, so personal data is never readable through the public API. Applications are reviewed in the Supabase dashboard (Table Editor), which uses the service role.

Only personal preferences stay on-device:

| Key                     | Contents                          |
| ----------------------- | --------------------------------- |
| `hirebase.saved`        | Array of saved job ids            |
| `hirebase.applications` | Your own submitted applications (powers "Applied" badges) |
| `hirebase.theme`        | `"light"` / `"dark"`              |

A `hydrated` flag guards the first client render: pages render skeletons until the fetch settles, avoiding SSR/client hydration mismatches. All storage access is wrapped in try/catch so private-browsing modes degrade gracefully.

### Supabase setup

1. Create a project at [database.new](https://database.new).
2. Open **SQL Editor**, paste and run [`supabase/schema.sql`](./supabase/schema.sql) (creates `jobs` + `applications` with RLS).
3. Paste and run [`supabase/seed.sql`](./supabase/seed.sql) to load the demo jobs (idempotent — skips existing ids). Regenerate it anytime with `node scripts/generate-seed-sql.mjs`.
4. Copy the Project URL and publishable key from **Project Settings → API** into `.env.local` (see `.env.example`).
5. For production, add the same two env vars in **Vercel → Project → Settings → Environment Variables**.

Reviewing applications: Supabase Dashboard → Table Editor → `applications`. Each row has the candidate's name, contact details, cover letter and resume link.

## CI/CD pipeline

Defined in [`.github/workflows/ci-cd.yml`](./.github/workflows/ci-cd.yml).

```
              ┌─────────────────────────────┐
 push/PR ───▶ │ quality                     │
              │  npm ci → lint → tsc → build│
              └──────────────┬──────────────┘
                             │ (must pass)
              ┌──────────────┴──────────────┐
              ▼                             ▼
   PR: deploy-preview            main: deploy-production
   vercel build + deploy         vercel build --prod + deploy
   (preview URL in job summary)  (live site updated)
```

Key properties:

- **Quality gate first** — nothing deploys unless lint, typecheck and a full production build pass.
- **Preview deployments** for every pull request; the URL is written to the workflow summary.
- **Concurrency control** cancels superseded runs on the same branch.
- Deploys use `vercel build` + `vercel deploy --prebuilt`, so the artifact deployed is exactly the one built in CI.

### One-time setup

1. Create the Vercel project: `npm i -g vercel && vercel link` (creates `.vercel/project.json`).
2. Create a token at **vercel.com → Account Settings → Tokens**.
3. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, add:
   - `VERCEL_TOKEN` — the token from step 2
   - `VERCEL_ORG_ID` — `orgId` from `.vercel/project.json`
   - `VERCEL_PROJECT_ID` — `projectId` from `.vercel/project.json`
4. In Vercel project settings, **disable** "Auto-deploy from Git" if connected, or simply don't connect the Git integration — CI owns deployments.
5. Push to `main` — the pipeline lints, builds and deploys.

## Local development

```bash
git clone <repo-url>
cd job-board
npm install
npm run dev
```

- Node.js ≥ 20.9 required (Next.js 16 minimum).
- No environment variables needed — the app is fully self-contained.

## Design decisions & trade-offs

| Decision | Rationale |
| --- | --- |
| Static-first, client-side data | Free hosting, instant loads, zero secrets; store is API-shaped for an easy backend swap later |
| Generated avatar gradients over logo images | No asset licensing, deterministic per company, zero layout shift |
| Relative seed dates (`daysAgo`) | The board never looks stale, whenever it is built or demoed |
| Inline theme script | The only reliable way to avoid dark-mode flash with SSG |
| Featured pinning inside every sort | Mirrors real job boards' monetization pattern without confusing the chosen sort |
| Weighted relevance scoring | "React" should rank a React-titled role above one that merely mentions React in prose |

---

_This documentation was generated with AI assistance (Claude Code) as part of the assessment deliverables._
