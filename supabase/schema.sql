-- HireBase schema for Supabase
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New query).

-- ============================== JOBS =================================
create table if not exists public.jobs (
  id text primary key,
  title text not null,
  company text not null,
  location text not null,
  workplace text not null check (workplace in ('Remote', 'Hybrid', 'On-site')),
  type text not null check (type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
  experience text not null check (experience in ('Entry', 'Mid', 'Senior', 'Lead')),
  salary_min numeric not null check (salary_min > 0),
  salary_max numeric not null check (salary_max >= salary_min),
  tags text[] not null default '{}',
  description text not null,
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  benefits text[] not null default '{}',
  posted_at timestamptz not null default now(),
  featured boolean not null default false,
  applicants integer not null default 0,
  logo_hue integer not null default 245 check (logo_hue between 0 and 360),
  created_at timestamptz not null default now()
);

alter table public.jobs enable row level security;

-- Anyone may browse jobs
create policy "jobs are publicly readable"
  on public.jobs for select
  to anon, authenticated
  using (true);

-- Anyone may post a job (demo app — no auth requirement)
create policy "anyone can post a job"
  on public.jobs for insert
  to anon, authenticated
  with check (true);

-- ========================== APPLICATIONS =============================
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id text not null references public.jobs(id) on delete cascade,
  name text not null,
  email text not null,
  phone text not null,
  resume_url text not null,
  cover_letter text not null default '',
  submitted_at timestamptz not null default now()
);

alter table public.applications enable row level security;

-- Candidates can submit applications…
create policy "anyone can apply"
  on public.applications for insert
  to anon, authenticated
  with check (true);

-- …but applications are NOT publicly readable (they contain personal data).
-- Review them in the Supabase dashboard (Table Editor), which uses the
-- service role and bypasses RLS. No select policy = no public reads.

-- ============================== GRANTS ===============================
-- If your project's Data API settings do not auto-expose new tables,
-- uncomment the grants below:
-- grant select, insert on public.jobs to anon, authenticated;
-- grant insert on public.applications to anon, authenticated;
