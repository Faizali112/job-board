"use client";

import Link from "next/link";
import { useState, ViewTransition } from "react";
import {
  ArrowLeft,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Gift,
  IndianRupee,
  ListChecks,
  MapPin,
  Share2,
  Users,
} from "lucide-react";
import { Job } from "@/lib/types";
import { formatSalary, isNew, timeAgo } from "@/lib/utils";
import { useJobs } from "@/lib/store";
import { useToast } from "./Toaster";
import { CompanyAvatar } from "./CompanyAvatar";
import { ApplyModal } from "./ApplyModal";
import { JobCard } from "./JobCard";
import {
  FeaturedBadge,
  NewBadge,
  TagBadge,
  TypeBadge,
  WorkplaceBadge,
} from "./Badge";

function Section({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: string[];
}) {
  return (
    <section>
      <h2 className="flex items-center gap-2 text-base font-bold">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-600 dark:text-zinc-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function JobDetail({ job }: { job: Job }) {
  const { jobs, isSaved, toggleSave, hydrated, hasApplied } = useJobs();
  const toast = useToast();
  const [applying, setApplying] = useState(false);

  const saved = hydrated && isSaved(job.id);
  const applied = hydrated && hasApplied(job.id);

  const similar = jobs
    .filter(
      (j) =>
        j.id !== job.id &&
        (j.company === job.company || j.tags.some((t) => job.tags.includes(t)))
    )
    .slice(0, 3);

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${job.title} at ${job.company}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast("Link copied to clipboard", "info");
    } catch {
      // user cancelled the share sheet — nothing to do
    }
  };

  const onSave = () => {
    toggleSave(job.id);
    toast(saved ? "Removed from saved jobs" : "Job saved", saved ? "info" : "success");
  };

  const facts = [
    { icon: MapPin, label: "Location", value: job.location },
    { icon: IndianRupee, label: "Salary", value: formatSalary(job) },
    { icon: BriefcaseBusiness, label: "Experience", value: `${job.experience} level` },
    { icon: CalendarDays, label: "Posted", value: timeAgo(job.postedAt) },
    { icon: Users, label: "Applicants", value: `${job.applicants}` },
    { icon: Building2, label: "Company", value: job.company },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all jobs
      </Link>

      {/* Header card */}
      <div className="animate-fade-up mt-5 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <ViewTransition name={`logo-${job.id}`} share="logo-morph" default="none">
            <CompanyAvatar company={job.company} hue={job.logoHue} size="lg" />
          </ViewTransition>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              {job.featured && <FeaturedBadge />}
              {isNew(job.postedAt) && <NewBadge />}
              <TypeBadge type={job.type} />
              <WorkplaceBadge workplace={job.workplace} />
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">{job.title}</h1>
            <p className="mt-1 text-base font-medium text-zinc-500 dark:text-zinc-400">
              {job.company} · {job.location}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {facts.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-zinc-100 bg-zinc-50 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-800/50"
            >
              <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 dark:text-zinc-500">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {applied ? (
            <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Application submitted
            </span>
          ) : (
            <button
              onClick={() => setApplying(true)}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-[0.98]"
            >
              Apply now
            </button>
          )}
          <button
            onClick={onSave}
            aria-pressed={saved}
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition active:scale-[0.98] ${
              saved
                ? "border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-400"
                : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            {saved ? "Saved" : "Save"}
          </button>
          <button
            onClick={onShare}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="animate-fade-up mt-6 rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900" style={{ animationDelay: "80ms" }}>
        <h2 className="text-base font-bold">About the role</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">{job.description}</p>

        <div className="mt-8 grid gap-8">
          <Section icon={ListChecks} title="What you'll do" items={job.responsibilities} />
          <Section icon={BriefcaseBusiness} title="What we're looking for" items={job.requirements} />
          <Section icon={Gift} title="Benefits & perks" items={job.benefits} />
        </div>

        <div className="mt-8 border-t border-zinc-100 pt-6 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Skills</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {job.tags.map((t) => (
              <TagBadge key={t} tag={t} />
            ))}
          </div>
        </div>
      </div>

      {/* Similar jobs */}
      {similar.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-bold">Similar jobs</h2>
          <div className="stagger mt-4 space-y-4">
            {similar.map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>
        </div>
      )}

      {applying && <ApplyModal job={job} onClose={() => setApplying(false)} />}
    </div>
  );
}
