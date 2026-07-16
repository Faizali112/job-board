"use client";

import { useEffect, useRef, useState } from "react";

/** Cycles through words with a typewriter effect; respects reduced motion. */
export function Typewriter({ words, className }: { words: string[]; className?: string }) {
  const [text, setText] = useState(words[0]);
  const [blink, setBlink] = useState(true);
  const state = useRef({ word: 0, char: words[0].length, deleting: false });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;

    let timer: number;
    const step = () => {
      const s = state.current;
      const current = words[s.word];

      if (!s.deleting) {
        s.char++;
        if (s.char >= current.length) {
          s.char = current.length;
          s.deleting = true;
          timer = window.setTimeout(step, 2000); // pause on full word
          setText(current.slice(0, s.char));
          return;
        }
      } else {
        s.char--;
        if (s.char <= 0) {
          s.deleting = false;
          s.word = (s.word + 1) % words.length;
        }
      }
      setText(words[s.word].slice(0, Math.max(s.char, 0)));
      timer = window.setTimeout(step, s.deleting ? 45 : 85);
    };

    timer = window.setTimeout(step, 1600);
    const blinkTimer = window.setInterval(() => setBlink((b) => !b), 500);
    return () => {
      clearTimeout(timer);
      clearInterval(blinkTimer);
    };
  }, [words]);

  return (
    <span className={className}>
      {text}
      <span
        aria-hidden
        className={`ml-0.5 inline-block w-[3px] rounded-full bg-indigo-500 transition-opacity ${
          blink ? "opacity-100" : "opacity-0"
        }`}
        style={{ height: "0.9em", verticalAlign: "-0.08em" }}
      />
    </span>
  );
}

/** Counts up from 0 to `value` when scrolled into view. */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Reduced motion: skip the animation and show the final value once
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplay(value);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        const start = performance.now();
        const DURATION = 1400;
        const tick = (now: number) => {
          const t = Math.min((now - start) / DURATION, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(Math.round(value * eased));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}
