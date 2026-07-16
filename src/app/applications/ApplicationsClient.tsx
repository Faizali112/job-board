"use client";

import Link from "next/link";
import { CheckCircle2, ClipboardList, FileText } from "lucide-react";
import { useJobs } from "@/lib/store";
import { CompanyAvatar } from "@/components/CompanyAvatar";
import { timeAgo } from "@/lib/utils";

export function ApplicationsClient() {
  const { jobs, applications, hydrated } = useJobs();

  const rows = applications
    .map((app) => ({ app, job: jobs.find((j) => j.id === app.jobId) }))
    .filter((r) => r.job)
    .sort((a, b) => new Date(b.app.submittedAt).getTime() - new Date(a.app.submittedAt).getTime());

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">My applications</h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Every application you submit is tracked here.
      </p>

      <div className="mt-8">
        {!hydrated ? (
          <div className="space-y-4">
            <div className="skeleton h-24 rounded-2xl" />
            <div className="skeleton h-24 rounded-2xl" />
          </div>
        ) : rows.length === 0 ? (
          <div className="animate-fade-in flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
              <ClipboardList className="h-6 w-6 text-zinc-400" />
            </div>
            <h2 className="mt-4 text-base font-semibold">No applications yet</h2>
            <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
              When you apply to a job it will show up here with its status.
            </p>
            <Link
              href="/"
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Find a job
            </Link>
          </div>
        ) : (
          <ul className="stagger space-y-4">
            {rows.map(({ app, job }) => (
              <li key={`${app.jobId}-${app.submittedAt}`}>
                <Link
                  href={`/jobs/${job!.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                  <CompanyAvatar company={job!.company} hue={job!.logoHue} />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-semibold">{job!.title}</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {job!.company} · applied {timeAgo(app.submittedAt)}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500">
                      <FileText className="h-3.5 w-3.5" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.open(app.resumeUrl, "_blank", "noopener,noreferrer");
                        }}
                        className="truncate underline-offset-2 hover:text-indigo-500 hover:underline"
                      >
                        View resume
                      </button>
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/20">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Submitted
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
