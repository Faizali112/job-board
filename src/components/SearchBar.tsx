"use client";

import { MapPin, Search, X } from "lucide-react";

export function SearchBar({
  query,
  location,
  onQuery,
  onLocation,
}: {
  query: string;
  location: string;
  onQuery: (v: string) => void;
  onLocation: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-lg shadow-zinc-900/5 sm:flex-row dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/20">
      <div className="relative flex-[1.4]">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Job title, company, or skill…"
          aria-label="Search jobs by title, company or skill"
          className="w-full rounded-xl bg-transparent py-3 pl-11 pr-9 text-sm outline-none placeholder:text-zinc-400 focus:bg-zinc-50 dark:focus:bg-zinc-800/60"
        />
        {query && (
          <button
            onClick={() => onQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="hidden w-px self-stretch bg-zinc-200 sm:block dark:bg-zinc-700" />

      <div className="relative flex-1">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={location}
          onChange={(e) => onLocation(e.target.value)}
          placeholder="City or “Remote”"
          aria-label="Filter by location"
          className="w-full rounded-xl bg-transparent py-3 pl-11 pr-9 text-sm outline-none placeholder:text-zinc-400 focus:bg-zinc-50 dark:focus:bg-zinc-800/60"
        />
        {location && (
          <button
            onClick={() => onLocation("")}
            aria-label="Clear location"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
