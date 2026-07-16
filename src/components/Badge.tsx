import { JobType, Workplace } from "@/lib/types";

const typeStyles: Record<JobType, string> = {
  "Full-time":
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/20",
  "Part-time":
    "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-400/20",
  Contract:
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/20",
  Internship:
    "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-600/20 dark:bg-fuchsia-500/10 dark:text-fuchsia-400 dark:ring-fuchsia-400/20",
};

const workplaceStyles: Record<Workplace, string> = {
  Remote:
    "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-400 dark:ring-violet-400/20",
  Hybrid:
    "bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/10 dark:text-cyan-400 dark:ring-cyan-400/20",
  "On-site":
    "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-400/20",
};

const base =
  "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset";

export function TypeBadge({ type }: { type: JobType }) {
  return <span className={`${base} ${typeStyles[type]}`}>{type}</span>;
}

export function WorkplaceBadge({ workplace }: { workplace: Workplace }) {
  return <span className={`${base} ${workplaceStyles[workplace]}`}>{workplace}</span>;
}

export function TagBadge({ tag }: { tag: string }) {
  return (
    <span className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-500/10 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-400/10">
      {tag}
    </span>
  );
}

export function NewBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-600 ring-1 ring-inset ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-400 dark:ring-indigo-400/20">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-indigo-500" />
      </span>
      New
    </span>
  );
}

export function FeaturedBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-gradient-to-r from-amber-100 to-orange-100 px-2 py-1 text-xs font-semibold text-orange-700 ring-1 ring-inset ring-orange-600/20 dark:from-amber-500/10 dark:to-orange-500/10 dark:text-amber-400 dark:ring-amber-400/20">
      ★ Featured
    </span>
  );
}
