"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Briefcase, Search } from "lucide-react";
import { useJobs } from "@/lib/store";
import { formatSalary } from "@/lib/utils";
import { CompanyAvatar } from "./CompanyAvatar";

/**
 * Global command palette: open with Ctrl/⌘+K, type to fuzzy-search jobs,
 * arrow keys to move, Enter to jump to the job.
 */
export function CommandPalette() {
  const router = useRouter();
  const { jobs } = useJobs();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs.slice(0, 6);
    return jobs
      .map((job) => {
        let score = 0;
        if (job.title.toLowerCase().includes(q)) score += 4;
        if (job.company.toLowerCase().includes(q)) score += 3;
        if (job.location.toLowerCase().includes(q)) score += 2;
        if (job.tags.some((t) => t.toLowerCase().includes(q))) score += 2;
        return { job, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((r) => r.job);
  }, [jobs, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  // Global shortcut + programmatic open (navbar button)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") close();
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hirebase:palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hirebase:palette", onOpen);
    };
  }, [close]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const onQueryChange = (value: string) => {
    setQuery(value);
    setActive(0); // reset selection whenever the query changes
  };

  const go = (id: string) => {
    close();
    router.push(`/jobs/${id}`);
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      go(results[active].id);
    }
  };

  // Keep the active row in view
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick job search"
    >
      <div className="animate-fade-in absolute inset-0 bg-zinc-950/50 backdrop-blur-sm" onClick={close} />

      <div className="animate-fade-up relative w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex items-center gap-3 border-b border-zinc-100 px-4 dark:border-zinc-800">
          <Search className="h-4.5 w-4.5 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Search jobs, companies, skills…"
            aria-label="Search jobs"
            className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-zinc-400"
          />
          <kbd className="shrink-0 rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800">
            ESC
          </kbd>
        </div>

        {results.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <Briefcase className="h-8 w-8 text-zinc-300 dark:text-zinc-600" />
            <p className="mt-3 text-sm font-medium">No matches for “{query}”</p>
            <p className="mt-1 text-xs text-zinc-400">Try a different keyword or skill.</p>
          </div>
        ) : (
          <ul ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
            {results.map((job, i) => (
              <li key={job.id} data-index={i}>
                <button
                  onClick={() => go(job.id)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    i === active
                      ? "bg-indigo-50 dark:bg-indigo-500/10"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                  }`}
                >
                  <CompanyAvatar company={job.company} hue={job.logoHue} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{job.title}</span>
                    <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {job.company} · {job.location} · {formatSalary(job)}
                    </span>
                  </span>
                  {i === active && <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500" />}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-4 border-t border-zinc-100 px-4 py-2.5 text-[11px] text-zinc-400 dark:border-zinc-800">
          <span><kbd className="font-semibold">↑↓</kbd> navigate</span>
          <span><kbd className="font-semibold">↵</kbd> open</span>
          <span><kbd className="font-semibold">esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
