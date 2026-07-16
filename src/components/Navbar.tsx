"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Briefcase, Bookmark, Menu, Plus, Search, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useJobs } from "@/lib/store";

const links = [
  { href: "/", label: "Browse jobs" },
  { href: "/saved", label: "Saved" },
  { href: "/applications", label: "My applications" },
];

export function Navbar() {
  const pathname = usePathname();
  const { savedIds, hydrated } = useJobs();
  const [open, setOpen] = useState(false);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/80 backdrop-blur-lg dark:border-zinc-800 dark:bg-zinc-950/80"
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
            <Briefcase className="h-4.5 w-4.5" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Hire<span className="text-indigo-500">Base</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
                }`}
              >
                {l.label}
                {l.href === "/saved" && hydrated && savedIds.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-indigo-500 px-1 text-[10px] font-bold text-white">
                    {savedIds.length}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-indigo-500" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.dispatchEvent(new Event("hirebase:palette"))}
            aria-label="Quick search (Ctrl+K)"
            className="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-white py-2 pl-3 pr-2 text-sm text-zinc-400 shadow-sm transition hover:border-zinc-300 hover:text-zinc-600 sm:flex dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
          >
            <Search className="h-4 w-4" />
            <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 text-[10px] font-semibold dark:border-zinc-600 dark:bg-zinc-700">
              Ctrl K
            </kbd>
          </button>
          <ThemeToggle />
          <Link
            href="/post-job"
            className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-[0.98] sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            Post a job
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-600 shadow-sm md:hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="animate-fade-in border-t border-zinc-200 bg-white px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                  pathname === l.href
                    ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {l.label}
                {l.href === "/saved" && hydrated && savedIds.length > 0 && (
                  <span className="flex items-center gap-1 text-xs text-indigo-500">
                    <Bookmark className="h-3.5 w-3.5" /> {savedIds.length}
                  </span>
                )}
              </Link>
            ))}
            <Link
              href="/post-job"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Post a job
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
