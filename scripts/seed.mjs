/**
 * Seed the Supabase `jobs` table with the bundled demo jobs.
 *
 * Usage (after filling .env.local and running supabase/schema.sql):
 *   node scripts/seed.mjs
 *
 * Requires Node 22.6+ (native TypeScript stripping to import data.ts).
 * Safe to re-run: upserts by id, never duplicates.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

// Minimal .env.local parser — avoids adding a dotenv dependency
function loadEnv(path) {
  try {
    for (const line of readFileSync(path, "utf8").split("\n")) {
      const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* file absent — rely on process env */
  }
}
loadEnv(new URL("../.env.local", import.meta.url));

const { SEED_JOBS } = await import("../src/lib/data.ts");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key);

const rows = SEED_JOBS.map((job) => ({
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
}));

const { error } = await supabase
  .from("jobs")
  .upsert(rows, { onConflict: "id", ignoreDuplicates: true });
if (error) {
  console.error("Seed failed:", error.message);
  console.error("Hint: make sure you ran supabase/schema.sql in the SQL Editor first.");
  process.exit(1);
}
console.log(`Seeded ${rows.length} jobs ✔`);
