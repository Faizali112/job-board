# Submission Guide (step-by-step)

Follow these steps in order. Total time: ~20 minutes.

## 1. Verify locally

```powershell
cd C:\Users\faiza\job-board
npm run build     # must finish with no errors
npm run dev       # open http://localhost:3000 and click through every page
```

Check: search, filters, sort, job detail, apply (fill the form), saved, applications, post a job, dark-mode toggle, mobile view (browser devtools).

## 2. Create the GitHub repository

1. Go to https://github.com/new
2. Name: `job-board` (public, **no** README/gitignore — the project has them)
3. Then:

```powershell
cd C:\Users\faiza\job-board
git add -A
git commit -m "HireBase job board: search, filters, apply flow, saved jobs, posting, dark mode, CI/CD"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/job-board.git
git push -u origin main
```

The CI **quality** job (lint + typecheck + build) will run immediately. The deploy job will fail until step 4 adds the secrets — that's expected.

## 3. Create the Vercel project

```powershell
npm i -g vercel
vercel login
vercel link      # choose "create new project", name it job-board
```

This writes `.vercel/project.json` (gitignored). Open it and note `orgId` and `projectId`.

Then create a token: https://vercel.com/account/tokens → Create → copy it.

> Important: do **not** connect the GitHub repo inside Vercel's dashboard (skip "Import Git Repository"). The GitHub Actions pipeline is the thing doing deployments — that's what the assessment asks for.

## 3.5 Supabase setup (database)

1. Create a free project at https://database.new
2. Dashboard → **SQL Editor** → New query → paste the whole of `supabase/schema.sql` → Run
3. Dashboard → **Project Settings → API** → copy **Project URL** and **anon public** key
4. Locally, create `.env.local` (copy `.env.example`) and fill both values
5. Seed demo jobs: `node scripts/seed.mjs`
6. In **Vercel → your project → Settings → Environment Variables**, add the same two:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (set for Production + Preview)

Now: jobs added in Supabase Table Editor appear on the site; applications land in the `applications` table with resume links.

## 4. Add GitHub secrets

Repo → **Settings → Secrets and variables → Actions → New repository secret** (three times):

| Name                | Value                              |
| ------------------- | ---------------------------------- |
| `VERCEL_TOKEN`      | the token you created              |
| `VERCEL_ORG_ID`     | `orgId` from `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` from `.vercel/project.json` |

## 5. Trigger the pipeline

```powershell
git commit --allow-empty -m "Trigger CI/CD deployment"
git push
```

Watch repo → **Actions** tab: `quality` → `deploy-production` should both go green. The production URL is printed in the deploy job's summary (it will be `https://job-board-<something>.vercel.app`).

## 6. Final checks before submitting

- [ ] Open the Vercel URL in an incognito window — every page works
- [ ] Test on your phone
- [ ] Put the live URL into `README.md` ("Live demo:" line), commit & push — this also proves the pipeline redeploys
- [ ] All three links open correctly from a device that's never seen them:
  - GitHub repo: `https://github.com/<YOU>/job-board`
  - Live demo: your Vercel URL
  - Documentation: `https://github.com/<YOU>/job-board/blob/main/DOCUMENTATION.md`

## 7. Submit

Reply to the assessment email with the three links, e.g.:

> Hi <name>,
>
> Please find my completed assessment below:
> - GitHub repository: <link>
> - Live demo (deployed via GitHub Actions CI/CD to Vercel): <link>
> - Documentation: <link>
>
> The project is a job board (HireBase) built with Next.js 16, TypeScript and Tailwind CSS, featuring search with relevance ranking, faceted filters, an application flow, saved jobs, job posting, dark mode and full responsive/accessible design. Every push to main is linted, type-checked, built and deployed automatically by the GitHub Actions pipeline.
>
> Regards,
> Faiz

Delete this file before pushing if you prefer (`git rm SETUP-GUIDE.md`) — or keep it; it documents your deployment process, which reads well too.
