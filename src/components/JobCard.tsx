"use client";

import Link from "next/link";
import { useMemo, useRef, ViewTransition } from "react";
import { ArrowUpRight, Bookmark, Flame, MapPin, Users, Zap } from "lucide-react";
import { Job } from "@/lib/types";
import { formatSalary, isNew, timeAgo } from "@/lib/utils";
import { matchScore } from "@/lib/match";
import { useJobs } from "@/lib/store";
import { useToast } from "./Toaster";
import { CompanyAvatar } from "./CompanyAvatar";
import { MatchRing } from "./MatchRing";
import { NewBadge, TagBadge, TypeBadge, WorkplaceBadge } from "./Badge";

export function JobCard({ job }: { job: Job }) {
  const { isSaved, toggleSave, hydrated, hasApplied, jobs, savedIds, applications } = useJobs();
  const toast = useToast();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const saved = hydrated && isSaved(job.id);
  const applied = hydrated && hasApplied(job.id);
  const hot = job.applicants > 100;

  // Personal match score, learned from saved + applied jobs
  const score = useMemo(() => {
    if (!hydrated) return null;
    const likedIds = new Set([...savedIds, ...applications.map((a) => a.jobId)]);
    likedIds.delete(job.id);
    const liked = jobs.filter((j) => likedIds.has(j.id));
    return matchScore(job, liked);
  }, [hydrated, savedIds, applications, jobs, job]);

  // Cursor-following spotlight + subtle 3D tilt
  const onMouseMove = (e: React.MouseEvent) => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--spot-x", `${x}px`);
    el.style.setProperty("--spot-y", `${y}px`);
    const rx = ((y - rect.height / 2) / rect.height) * -2;
    const ry = ((x - rect.width / 2) / rect.width) * 2;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  };

  const onMouseLeave = () => {
    const el = cardRef.current;
    if (el) el.style.transform = "";
  };

  const onSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave(job.id);
    toast(saved ? "Removed from saved jobs" : "Job saved — find it under Saved", saved ? "info" : "success");
  };

  return (
    <Link
      ref={cardRef}
      href={`/jobs/${job.id}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ "--hue": job.logoHue } as React.CSSProperties}
      className={`spotlight-card hue-card group relative block overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 will-change-transform hover:shadow-xl dark:bg-zinc-900 ${
        job.featured
          ? "border-indigo-200 ring-1 ring-indigo-100 dark:border-indigo-500/30 dark:ring-indigo-500/10"
          : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
      }`}
    >
      {/* Company-colour accent rail */}
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 opacity-60 transition-all duration-300 group-hover:w-1.5 group-hover:opacity-100"
        style={{
          background: `linear-gradient(180deg, hsl(${job.logoHue} 72% 58%), hsl(${(job.logoHue + 40) % 360} 70% 48%))`,
        }}
      />

      {job.featured && (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-amber-300/30 to-orange-400/20 blur-2xl"
        />
      )}

      <div className="p-5 pl-6">
        <div className="flex items-start gap-4">
          <div className="relative">
            <ViewTransition name={`logo-${job.id}`} share="logo-morph" default="none">
              <CompanyAvatar company={job.company} hue={job.logoHue} />
            </ViewTransition>
            {hot && (
              <span
                title="High interest role"
                className="absolute -bottom-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-orange-500 text-white shadow dark:border-zinc-900"
              >
                <Flame className="h-3 w-3" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="font-semibold text-zinc-500 dark:text-zinc-400">{job.company}</span>
              <span className="text-zinc-300 dark:text-zinc-600">·</span>
              <span className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500">
                <MapPin className="h-3 w-3" />
                {job.location}
              </span>
              <span className="text-zinc-300 dark:text-zinc-600">·</span>
              <span className="text-zinc-400 dark:text-zinc-500">{timeAgo(job.postedAt)}</span>
            </div>

            <h3 className="mt-1 flex items-center gap-1.5 text-lg font-bold tracking-tight text-zinc-900 transition-colors dark:text-zinc-50">
              <span
                className="truncate underline-offset-4 transition group-hover:underline"
                style={{ textDecorationColor: `hsl(${job.logoHue} 72% 58%)` }}
              >
                {job.title}
              </span>
              <ArrowUpRight className="h-4.5 w-4.5 shrink-0 -translate-x-1 translate-y-1 text-zinc-300 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-zinc-500 group-hover:opacity-100 dark:text-zinc-600 dark:group-hover:text-zinc-300" />
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {isNew(job.postedAt) && <NewBadge />}
              {applied && (
                <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/20">
                  ✓ Applied
                </span>
              )}
              <TypeBadge type={job.type} />
              <WorkplaceBadge workplace={job.workplace} />
              {job.tags.slice(0, 3).map((t) => (
                <TagBadge key={t} tag={t} />
              ))}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-2">
            <button
              onClick={onSave}
              aria-label={saved ? "Remove from saved jobs" : "Save job"}
              aria-pressed={saved}
              className={`rounded-lg p-2 transition active:scale-90 ${
                saved
                  ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                  : "text-zinc-300 hover:bg-zinc-100 hover:text-zinc-600 dark:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
              }`}
            >
              <Bookmark className={`h-4.5 w-4.5 ${saved ? "bookmark-pop fill-current" : ""}`} />
            </button>
            {score !== null && <MatchRing score={score} />}
          </div>
        </div>

        {/* Footer strip: salary front-and-centre + social proof + reveal CTA */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-zinc-200 pt-3.5 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <span className="salary-chip rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums">
              {formatSalary(job)}
            </span>
            <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
              <Users className="h-3.5 w-3.5" />
              {job.applicants} applicants
            </span>
            {job.experience !== "Entry" && (
              <span className="hidden items-center gap-1 text-xs text-zinc-400 sm:flex dark:text-zinc-500">
                <Zap className="h-3.5 w-3.5" />
                {job.experience} level
              </span>
            )}
          </div>

          <span className="hidden translate-x-2 items-center gap-1 text-xs font-semibold text-indigo-600 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:flex dark:text-indigo-400">
            View role
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
