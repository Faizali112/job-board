"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, SearchX, SlidersHorizontal, X } from "lucide-react";
import { DEFAULT_FILTERS, Filters, Job } from "@/lib/types";
import { useJobs } from "@/lib/store";
import { SearchBar } from "./SearchBar";
import { FilterPanel } from "./FilterPanel";
import { JobCard } from "./JobCard";

/** Score a job against a text query for "relevance" sorting. */
function relevance(job: Job, q: string): number {
  const query = q.toLowerCase();
  let score = 0;
  if (job.title.toLowerCase().includes(query)) score += 4;
  if (job.company.toLowerCase().includes(query)) score += 3;
  if (job.tags.some((t) => t.toLowerCase().includes(query))) score += 2;
  if (job.description.toLowerCase().includes(query)) score += 1;
  return score;
}

function applyFilters(jobs: Job[], f: Filters): Job[] {
  const q = f.query.trim().toLowerCase();
  const loc = f.location.trim().toLowerCase();

  let result = jobs.filter((job) => {
    if (q && relevance(job, q) === 0) return false;
    if (loc && !job.location.toLowerCase().includes(loc) && !(loc === "remote" && job.workplace === "Remote"))
      return false;
    if (f.types.length && !f.types.includes(job.type)) return false;
    if (f.workplaces.length && !f.workplaces.includes(job.workplace)) return false;
    if (f.experiences.length && !f.experiences.includes(job.experience)) return false;
    if (f.minSalary > 0 && job.salaryMax < f.minSalary) return false;
    return true;
  });

  switch (f.sort) {
    case "salary-high":
      result = [...result].sort((a, b) => b.salaryMax - a.salaryMax);
      break;
    case "salary-low":
      result = [...result].sort((a, b) => a.salaryMin - b.salaryMin);
      break;
    case "relevance":
      if (q) result = [...result].sort((a, b) => relevance(b, q) - relevance(a, q));
      break;
    case "newest":
    default:
      // jobs already arrive newest-first from the store
      break;
  }

  // Featured jobs float to the top within the chosen ordering
  return [...result.filter((j) => j.featured), ...result.filter((j) => !j.featured)];
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start gap-4">
        <div className="skeleton h-12 w-12 rounded-xl" />
        <div className="flex-1 space-y-3">
          <div className="skeleton h-4 w-2/5" />
          <div className="skeleton h-3 w-1/4" />
          <div className="skeleton h-3 w-3/5" />
          <div className="flex gap-2">
            <div className="skeleton h-6 w-16" />
            <div className="skeleton h-6 w-16" />
            <div className="skeleton h-6 w-20" />
          </div>
        </div>
      </div>
    </div>
  );
}

const SORT_LABELS: Record<Filters["sort"], string> = {
  newest: "Newest first",
  relevance: "Most relevant",
  "salary-high": "Salary: high to low",
  "salary-low": "Salary: low to high",
};

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      onClick={onRemove}
      className="animate-fade-in group/fc inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 py-1 pl-3 pr-2 text-xs font-semibold text-indigo-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
    >
      {label}
      <X className="h-3 w-3 rounded-full transition group-hover/fc:rotate-90" />
    </button>
  );
}

export function JobBoard() {
  const { jobs, hydrated, hasApplied } = useJobs();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Trending-skill chips in the hero fire this event
  useEffect(() => {
    const onSearch = (e: Event) => {
      const term = (e as CustomEvent<string>).detail;
      setFilters((f) => ({ ...f, query: term, sort: "relevance" }));
    };
    window.addEventListener("hirebase:search", onSearch);
    return () => window.removeEventListener("hirebase:search", onSearch);
  }, []);

  // Hide jobs the user has already applied to — they live on /applications instead
  const unapplied = useMemo(
    () => (hydrated ? jobs.filter((j) => !hasApplied(j.id)) : jobs),
    [jobs, hydrated, hasApplied],
  );

  const filtered = useMemo(() => applyFilters(unapplied, filters), [unapplied, filters]);

  // Facet counts reflect the current search text so numbers stay honest
  const counts = useMemo(() => {
    const base = applyFilters(unapplied, { ...DEFAULT_FILTERS, query: filters.query, location: filters.location });
    const tally = (key: (j: Job) => string) =>
      base.reduce<Record<string, number>>((acc, j) => {
        acc[key(j)] = (acc[key(j)] ?? 0) + 1;
        return acc;
      }, {});
    return {
      types: tally((j) => j.type),
      workplaces: tally((j) => j.workplace),
      experiences: tally((j) => j.experience),
    };
  }, [unapplied, filters.query, filters.location]);

  const activeFilterCount =
    filters.types.length +
    filters.workplaces.length +
    filters.experiences.length +
    (filters.minSalary > 0 ? 1 : 0);

  return (
    <div id="jobs" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="relative z-10 -mt-7">
        <SearchBar
          query={filters.query}
          location={filters.location}
          onQuery={(query) =>
            setFilters((f) => ({
              ...f,
              query,
              sort: query && f.sort === "newest" ? "relevance" : f.sort,
            }))
          }
          onLocation={(location) => setFilters((f) => ({ ...f, location }))}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop filter sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <FilterPanel filters={filters} onChange={setFilters} counts={counts} />
          </div>
        </aside>

        <section aria-label="Job listings">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-500 dark:text-zinc-400" aria-live="polite">
              {hydrated ? (
                <>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {filtered.length}
                  </span>{" "}
                  {filtered.length === 1 ? "job" : "jobs"} found
                </>
              ) : (
                "Loading jobs…"
              )}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 shadow-sm lg:hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <label className="relative flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
                <span className="sr-only">Sort jobs</span>
                <select
                  value={filters.sort}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, sort: e.target.value as Filters["sort"] }))
                  }
                  className="cursor-pointer appearance-none rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-8 text-sm font-medium text-zinc-700 shadow-sm outline-none transition focus:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {Object.entries(SORT_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Active filter chips — one tap removes */}
          {(activeFilterCount > 0 || filters.query || filters.location) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {filters.query && (
                <FilterChip
                  label={`“${filters.query}”`}
                  onRemove={() => setFilters((f) => ({ ...f, query: "" }))}
                />
              )}
              {filters.location && (
                <FilterChip
                  label={`📍 ${filters.location}`}
                  onRemove={() => setFilters((f) => ({ ...f, location: "" }))}
                />
              )}
              {filters.types.map((t) => (
                <FilterChip
                  key={t}
                  label={t}
                  onRemove={() =>
                    setFilters((f) => ({ ...f, types: f.types.filter((x) => x !== t) }))
                  }
                />
              ))}
              {filters.workplaces.map((w) => (
                <FilterChip
                  key={w}
                  label={w}
                  onRemove={() =>
                    setFilters((f) => ({
                      ...f,
                      workplaces: f.workplaces.filter((x) => x !== w),
                    }))
                  }
                />
              ))}
              {filters.experiences.map((x) => (
                <FilterChip
                  key={x}
                  label={`${x} level`}
                  onRemove={() =>
                    setFilters((f) => ({
                      ...f,
                      experiences: f.experiences.filter((e) => e !== x),
                    }))
                  }
                />
              ))}
              {filters.minSalary > 0 && (
                <FilterChip
                  label={`₹${filters.minSalary}+ LPA`}
                  onRemove={() => setFilters((f) => ({ ...f, minSalary: 0 }))}
                />
              )}
              <button
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="text-xs font-medium text-zinc-400 underline-offset-2 transition hover:text-zinc-600 hover:underline dark:hover:text-zinc-300"
              >
                Clear all
              </button>
            </div>
          )}

          {!hydrated ? (
            <div className="space-y-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : filtered.length === 0 ? (
            <div className="animate-fade-in flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
                <SearchX className="h-6 w-6 text-zinc-400" />
              </div>
              <h3 className="mt-4 text-base font-semibold">No jobs match your search</h3>
              <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                Try a broader keyword, remove some filters, or lower the minimum salary.
              </p>
              <button
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div key={JSON.stringify(filters)} className="stagger space-y-4">
              {filtered.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div
            className="animate-fade-in absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Filters</h2>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterPanel filters={filters} onChange={setFilters} counts={counts} />
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Show {filtered.length} {filtered.length === 1 ? "job" : "jobs"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
