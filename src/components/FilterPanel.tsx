"use client";

import {
  Baby,
  Briefcase,
  Building,
  Clock,
  Crown,
  FileSignature,
  GraduationCap,
  Home,
  Laptop,
  RotateCcw,
  Rocket,
  Star,
} from "lucide-react";
import {
  DEFAULT_FILTERS,
  Experience,
  Filters,
  JobType,
  Workplace,
} from "@/lib/types";

const JOB_TYPES: { value: JobType; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "Full-time", icon: Briefcase },
  { value: "Part-time", icon: Clock },
  { value: "Contract", icon: FileSignature },
  { value: "Internship", icon: GraduationCap },
];

const WORKPLACES: { value: Workplace; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "Remote", icon: Home },
  { value: "Hybrid", icon: Laptop },
  { value: "On-site", icon: Building },
];

const EXPERIENCES: { value: Experience; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "Entry", icon: Baby },
  { value: "Mid", icon: Rocket },
  { value: "Senior", icon: Star },
  { value: "Lead", icon: Crown },
];

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function ChipGroup<T extends string>({
  legend,
  options,
  selected,
  onChange,
  counts,
}: {
  legend: string;
  options: { value: T; icon: React.ComponentType<{ className?: string }> }[];
  selected: T[];
  onChange: (next: T[]) => void;
  counts: Record<string, number>;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {legend}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map(({ value, icon: Icon }) => {
          const active = selected.includes(value);
          const count = counts[value] ?? 0;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(toggle(selected, value))}
              aria-pressed={active}
              disabled={count === 0 && !active}
              className={`filter-chip group/chip inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 ${
                active
                  ? "border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "border-zinc-200 bg-white text-zinc-600 hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 transition-transform duration-200 ${active ? "scale-110" : "group-hover/chip:rotate-6"}`} />
              {value}
              <span
                className={`rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums transition ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-zinc-100 text-zinc-400 dark:bg-zinc-700 dark:text-zinc-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function FilterPanel({
  filters,
  onChange,
  counts,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  counts: {
    types: Record<string, number>;
    workplaces: Record<string, number>;
    experiences: Record<string, number>;
  };
}) {
  const activeCount =
    filters.types.length +
    filters.workplaces.length +
    filters.experiences.length +
    (filters.minSalary > 0 ? 1 : 0);

  const sliderPct = (filters.minSalary / 50) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Filters
          {activeCount > 0 && (
            <span className="animate-fade-in grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </h2>
        {activeCount > 0 && (
          <button
            onClick={() =>
              onChange({
                ...DEFAULT_FILTERS,
                query: filters.query,
                location: filters.location,
                sort: filters.sort,
              })
            }
            className="group flex items-center gap-1 text-xs font-medium text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400"
          >
            <RotateCcw className="h-3 w-3 transition-transform duration-300 group-hover:-rotate-180" />
            Reset
          </button>
        )}
      </div>

      <ChipGroup
        legend="Job type"
        options={JOB_TYPES}
        selected={filters.types}
        onChange={(types) => onChange({ ...filters, types })}
        counts={counts.types}
      />

      <hr className="border-zinc-200 dark:border-zinc-800" />

      <ChipGroup
        legend="Workplace"
        options={WORKPLACES}
        selected={filters.workplaces}
        onChange={(workplaces) => onChange({ ...filters, workplaces })}
        counts={counts.workplaces}
      />

      <hr className="border-zinc-200 dark:border-zinc-800" />

      <ChipGroup
        legend="Experience level"
        options={EXPERIENCES}
        selected={filters.experiences}
        onChange={(experiences) => onChange({ ...filters, experiences })}
        counts={counts.experiences}
      />

      <hr className="border-zinc-200 dark:border-zinc-800" />

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="min-salary"
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            Minimum salary
          </label>
          <span
            key={filters.minSalary}
            className="animate-fade-in rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
          >
            {filters.minSalary > 0 ? `₹${filters.minSalary}+ LPA` : "Any"}
          </span>
        </div>
        <input
          id="min-salary"
          type="range"
          min={0}
          max={50}
          step={5}
          value={filters.minSalary}
          onChange={(e) => onChange({ ...filters, minSalary: Number(e.target.value) })}
          className="salary-slider mt-3 w-full"
          style={{
            background: `linear-gradient(90deg, rgb(99 102 241) ${sliderPct}%, var(--slider-track) ${sliderPct}%)`,
          }}
        />
        <div className="flex justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
          <span>Any</span>
          <span>₹25 LPA</span>
          <span>₹50 LPA</span>
        </div>
      </div>
    </div>
  );
}
