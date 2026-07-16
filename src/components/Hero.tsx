"use client";

import { Flame, Sparkles } from "lucide-react";
import { useJobs } from "@/lib/store";
import { Typewriter } from "./motion";

const ROLES = ["moves you forward", "feels like play", "pays what you're worth", "you'll brag about"];

/** Fired by skill chips; JobBoard listens and applies the search. */
export function dispatchSearch(term: string) {
  window.dispatchEvent(new CustomEvent("hirebase:search", { detail: term }));
  document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const TRENDING = ["React", "Python", "AWS", "Kotlin", "Figma", "Go"];

export function Hero() {
  const { jobs, hydrated } = useJobs();

  return (
    <section className="relative overflow-hidden border-b border-zinc-200 bg-white/70 pb-16 pt-14 backdrop-blur-[2px] dark:border-zinc-800 dark:bg-zinc-950/70 sm:pt-20">
      {/* Decorative gradient orbs */}
      <div
        aria-hidden
        className="hero-orb absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-600/15"
      />
      <div
        aria-hidden
        className="hero-orb absolute -right-16 top-8 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/15"
        style={{ animationDelay: "-3.5s" }}
      />
      <div
        aria-hidden
        className="hero-orb absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-fuchsia-400/10 blur-3xl dark:bg-fuchsia-600/10"
        style={{ animationDelay: "-5s" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6">
        <span className="animate-fade-up inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-400">
          <Sparkles className="h-3.5 w-3.5" />
          {hydrated && jobs.length > 0 ? `${jobs.length} curated roles` : "Curated tech roles"} · press{" "}
          <kbd className="rounded bg-white/70 px-1 font-mono dark:bg-zinc-800">Ctrl K</kbd> to search anywhere
        </span>

        <h1
          className="animate-fade-up mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
          style={{ animationDelay: "60ms" }}
        >
          Find work that{" "}
          <span className="block bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent sm:inline">
            <Typewriter words={ROLES} />
          </span>
        </h1>

        <p
          className="animate-fade-up mx-auto mt-5 max-w-xl text-base text-zinc-500 dark:text-zinc-400 sm:text-lg"
          style={{ animationDelay: "120ms" }}
        >
          Search hand-picked tech roles, filter by what matters to you, and apply
          in minutes — no clutter, no spam.
        </p>

        {/* Trending skill chips — one tap runs the search */}
        <div
          className="animate-fade-up mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-2"
          style={{ animationDelay: "180ms" }}
        >
          <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            Trending
          </span>
          {TRENDING.map((skill) => (
            <button
              key={skill}
              onClick={() => dispatchSearch(skill)}
              className="rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-600 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md active:scale-95 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400"
            >
              {skill}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
