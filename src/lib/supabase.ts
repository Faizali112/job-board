import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Job, JobType, Workplace, Experience } from "./types";

/**
 * Shared browser client. Null when env vars are absent so the app can fall
 * back to bundled seed data — the site stays fully functional without a
 * database (useful for local dev and preview deploys).
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null;

/** Row shape of the `jobs` table (snake_case per Postgres convention). */
export interface JobRow {
  id: string;
  title: string;
  company: string;
  location: string;
  workplace: string;
  type: string;
  experience: string;
  salary_min: number;
  salary_max: number;
  tags: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  posted_at: string;
  featured: boolean;
  applicants: number;
  logo_hue: number;
}

export function rowToJob(row: JobRow): Job {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    workplace: row.workplace as Workplace,
    type: row.type as JobType,
    experience: row.experience as Experience,
    salaryMin: Number(row.salary_min),
    salaryMax: Number(row.salary_max),
    tags: row.tags ?? [],
    description: row.description,
    responsibilities: row.responsibilities ?? [],
    requirements: row.requirements ?? [],
    benefits: row.benefits ?? [],
    postedAt: row.posted_at,
    featured: row.featured || undefined,
    applicants: row.applicants ?? 0,
    logoHue: row.logo_hue ?? 245,
  };
}

export function jobToRow(job: Job): JobRow {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    workplace: job.workplace,
    type: job.type,
    experience: job.experience,
    salary_min: job.salaryMin,
    salary_max: job.salaryMax,
    tags: job.tags,
    description: job.description,
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    benefits: job.benefits,
    posted_at: job.postedAt,
    featured: !!job.featured,
    applicants: job.applicants,
    logo_hue: job.logoHue,
  };
}
