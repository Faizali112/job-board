import Link from "next/link";
import { Briefcase } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
            <Briefcase className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-semibold">
            Hire<span className="text-indigo-500">Base</span>
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm text-zinc-500 dark:text-zinc-400">
          <Link href="/" className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
            Browse jobs
          </Link>
          <Link href="/post-job" className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
            Post a job
          </Link>
          <Link href="/saved" className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
            Saved
          </Link>
        </div>
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Built with Next.js · Demo project
        </p>
      </div>
    </footer>
  );
}
