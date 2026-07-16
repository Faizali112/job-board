"use client";

import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { useJobs } from "@/lib/store";
import { JobDetail } from "@/components/JobDetail";

/**
 * Job lookup happens on the client because user-posted jobs live in
 * localStorage and are not known to the server at build time.
 */
export function JobPageClient({ id }: { id: string }) {
  const { jobs, hydrated } = useJobs();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="skeleton h-6 w-32" />
        <div className="mt-6 rounded-3xl border border-zinc-200 p-8 dark:border-zinc-800">
          <div className="flex gap-5">
            <div className="skeleton h-16 w-16 rounded-2xl" />
            <div className="flex-1 space-y-3">
              <div className="skeleton h-5 w-1/3" />
              <div className="skeleton h-7 w-2/3" />
              <div className="skeleton h-4 w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const job = jobs.find((j) => j.id === id);

  if (!job) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
          <FileQuestion className="h-7 w-7 text-zinc-400" />
        </div>
        <h1 className="mt-5 text-xl font-bold">Job not found</h1>
        <p className="mt-2 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          This listing may have been removed, or the link is incorrect.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          Browse all jobs
        </Link>
      </div>
    );
  }

  return <JobDetail job={job} />;
}
