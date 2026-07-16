import { Job } from "./types";

/**
 * Personal match score: compares a job against the user's demonstrated
 * taste (saved + applied jobs). Pure client-side "AI" — no network calls.
 *
 * Signals, weighted:
 *   skill-tag overlap   45%
 *   experience level    20%
 *   workplace style     15%
 *   salary trajectory   10%
 *   location affinity   10%
 *
 * Returns null when the user has no history yet (nothing to compare against).
 */
export function matchScore(job: Job, liked: Job[]): number | null {
  if (liked.length === 0) return null;

  // Tag affinity: how many of this job's tags appear in liked jobs (weighted by frequency)
  const tagFreq = new Map<string, number>();
  for (const l of liked) {
    for (const t of l.tags) {
      const key = t.toLowerCase();
      tagFreq.set(key, (tagFreq.get(key) ?? 0) + 1);
    }
  }
  const tagHits = job.tags.reduce(
    (sum, t) => sum + Math.min(tagFreq.get(t.toLowerCase()) ?? 0, 3) / 3,
    0
  );
  const tagScore = Math.min(tagHits / Math.max(Math.min(job.tags.length, 3), 1), 1);

  // Experience: exact level match, adjacent levels partial credit
  const LEVELS = ["Entry", "Mid", "Senior", "Lead"] as const;
  const jobLevel = LEVELS.indexOf(job.experience);
  const expScore =
    liked.reduce((sum, l) => {
      const d = Math.abs(LEVELS.indexOf(l.experience) - jobLevel);
      return sum + (d === 0 ? 1 : d === 1 ? 0.5 : 0);
    }, 0) / liked.length;

  // Workplace style preference
  const wpScore =
    liked.filter((l) => l.workplace === job.workplace).length / liked.length;

  // Salary: does this job pay at least around the user's typical range?
  const avgMid =
    liked.reduce((sum, l) => sum + (l.salaryMin + l.salaryMax) / 2, 0) / liked.length;
  const jobMid = (job.salaryMin + job.salaryMax) / 2;
  const salScore = Math.max(0, Math.min(jobMid / Math.max(avgMid, 1), 1));

  // Location: same city (or both remote) counts
  const city = (loc: string) => loc.split(",")[0].trim().toLowerCase();
  const locScore =
    liked.filter(
      (l) =>
        city(l.location) === city(job.location) ||
        (l.workplace === "Remote" && job.workplace === "Remote")
    ).length / liked.length;

  const raw =
    tagScore * 0.45 +
    expScore * 0.2 +
    wpScore * 0.15 +
    salScore * 0.1 +
    locScore * 0.1;

  // Map to a friendly 35–99 range: even weak matches feel encouraging,
  // and nothing claims a perfect 100.
  return Math.round(35 + raw * 64);
}

/** Ring colour by score band. */
export function matchTone(score: number): { stroke: string; text: string; label: string } {
  if (score >= 80)
    return { stroke: "rgb(16 185 129)", text: "text-emerald-600 dark:text-emerald-400", label: "Great match" };
  if (score >= 60)
    return { stroke: "rgb(99 102 241)", text: "text-indigo-600 dark:text-indigo-400", label: "Good match" };
  return { stroke: "rgb(161 161 170)", text: "text-zinc-500 dark:text-zinc-400", label: "Match" };
}
