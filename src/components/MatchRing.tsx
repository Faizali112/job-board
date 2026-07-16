"use client";

import { matchTone } from "@/lib/match";

/** Animated circular progress ring showing the personal match percentage. */
export function MatchRing({ score }: { score: number }) {
  const tone = matchTone(score);
  const R = 16;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - score / 100);

  return (
    <div
      className="flex flex-col items-center gap-0.5"
      title={`${tone.label}: based on jobs you saved and applied to`}
    >
      <div className="relative h-11 w-11">
        <svg viewBox="0 0 40 40" className="match-ring h-11 w-11">
          <circle
            cx="20"
            cy="20"
            r={R}
            fill="none"
            strokeWidth="3.5"
            className="stroke-zinc-100 dark:stroke-zinc-800"
          />
          <circle
            className="progress"
            cx="20"
            cy="20"
            r={R}
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            stroke={tone.stroke}
            style={{ strokeDashoffset: offset }}
          />
        </svg>
        <span
          className={`absolute inset-0 grid place-items-center text-[11px] font-extrabold tabular-nums ${tone.text}`}
        >
          {score}
        </span>
      </div>
      <span className="text-[9px] font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
        match
      </span>
    </div>
  );
}
