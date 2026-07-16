<div align="center">

# 💼 HireBase

**A modern job board that learns what you like.**

Search curated tech roles · save & apply in minutes · post jobs instantly

[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci-cd.yml)
[![Next.js](https://img.shields.io/badge/Next.js_16-black?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?logo=vercel)](https://vercel.com)

**[🌐 Live Demo](https://hirebase-self.vercel.app/)** · **[📚 Full Documentation](./DOCUMENTATION.md)** · **[⚡ Quick Start](#-quick-start)**

</div>

---

## ✨ What makes it different

| | |
|---|---|
| 🎯 **Match scores** | Save or apply to a job — every card grows an animated ring showing how well other roles fit *you*. Computed client-side from your skills, level, workplace and salary preferences. |
| ⌨️ **Command palette** | `Ctrl K` anywhere. Fuzzy search across titles, companies, skills. Full keyboard navigation. |
| 🎬 **Living UI** | Logos morph between pages (View Transitions API), cards tilt and glow under your cursor, confetti when you apply, an ambient particle field follows your mouse. |
| 🗄️ **Real backend** | Jobs and applications live in Supabase Postgres behind Row Level Security. Applications are insert-only to the public — personal data can't be read through the API. |
| 📎 **No file storage** | Resumes travel as share links (Google Drive / Dropbox). Zero storage cost, zero upload complexity. |

## 🧭 Feature map

```
Browse    →  instant search · relevance ranking · filter chips with live counts
              salary slider · sort · removable active-filter chips
Job page  →  facts grid · responsibilities / requirements / benefits
              share button · similar jobs · logo morph transition
Apply     →  validated form · resume share-link · confetti · tracked in Supabase
Save      →  one-tap bookmark · navbar badge · saved page
Post      →  two-section form · publishes to Postgres · live for everyone
Extras    →  dark mode (no flash) · fully responsive · a11y + reduced motion
```

## ⚡ Quick start

```bash
git clone <this-repo> && cd job-board
npm install
cp .env.example .env.local   # add your Supabase URL + publishable key
npm run dev                  # → http://localhost:3000
```

<details>
<summary><b>🗄️ Database setup (2 minutes)</b></summary>

1. Create a free project at [database.new](https://database.new)
2. **SQL Editor** → run [`supabase/schema.sql`](./supabase/schema.sql) — tables + RLS
3. **SQL Editor** → run [`supabase/seed.sql`](./supabase/seed.sql) — 24 demo jobs
4. **Project Settings → API** → copy URL + publishable key into `.env.local`

Applications land in **Table Editor → applications** with candidate details and resume links.

</details>

<details>
<summary><b>🚀 Deployment (CI/CD)</b></summary>

Every push to `main` runs [`.github/workflows/ci-cd.yml`](./.github/workflows/ci-cd.yml):

```
push → lint → typecheck → build → deploy (Vercel)
 PR  → lint → typecheck → build → preview deploy
```

Required GitHub secrets: `VERCEL_TOKEN` · `VERCEL_ORG_ID` · `VERCEL_PROJECT_ID`
Required Vercel env vars: `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_ANON_KEY`

</details>

## 🛠️ Stack

**Next.js 16** (App Router, View Transitions) · **TypeScript** strict · **Tailwind CSS v4** · **Supabase** (Postgres + RLS) · **GitHub Actions → Vercel** · zero animation libraries — every effect is hand-rolled CSS/canvas

## 📁 Structure

```
src/
├─ app/            routes — home, jobs/[id], saved, applications, post-job
├─ components/     JobCard · FilterPanel · CommandPalette · ApplyModal · …
└─ lib/            store (Context + Supabase) · match engine · types · utils
supabase/          schema.sql (tables + RLS) · seed.sql (demo data)
.github/workflows/ ci-cd.yml
```

---

<div align="center">

Built with **AI-assisted development** (Claude Code) · [Full feature documentation →](./DOCUMENTATION.md)

</div>
