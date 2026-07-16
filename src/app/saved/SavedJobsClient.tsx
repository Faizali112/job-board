"use client";

import Link from "next/link";
import { BookmarkX } from "lucide-react";
import { useJobs } from "@/lib/store";
import { JobCard } from "@/components/JobCard";

export function SavedJobsClient() {
  const { jobs, savedIds, hydrated } = useJobs();
  const saved = jobs.filter((j) => savedIds.includes(j.id));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">Saved jobs</h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Bookmarked roles stay here so you can compare and apply when ready.
      </p>

      <div className="mt-8">
        {!hydrated ? (
          <div className="space-y-4">
            <div className="skeleton h-36 rounded-2xl" />
            <div className="skeleton h-36 rounded-2xl" />
          </div>
        ) : saved.length === 0 ? (
          <div className="animate-fade-in flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
              <BookmarkX className="h-6 w-6 text-zinc-400" />
            </div>
            <h2 className="mt-4 text-base font-semibold">Nothing saved yet</h2>
            <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
              Tap the bookmark icon on any job card to keep it here.
            </p>
            <Link
              href="/"
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Browse jobs
            </Link>
          </div>
        ) : (
          <div className="stagger space-y-4">
            {saved.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
