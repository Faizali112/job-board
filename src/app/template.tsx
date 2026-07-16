"use client";

import { ViewTransition } from "react";

/**
 * Remounts on every route navigation (template semantics), wrapping the new
 * page in a <ViewTransition> so old content fades out and new content
 * slides in. CSS lives in globals.css under .page-enter / .page-exit.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
