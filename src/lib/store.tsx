"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { Application, Job } from "./types";
import { supabase, rowToJob, jobToRow, JobRow } from "./supabase";

const SAVED_KEY = "hirebase.saved";
const APPLIED_KEY = "hirebase.applications";

interface JobsContextValue {
  /** Jobs from the Supabase `jobs` table, newest first */
  jobs: Job[];
  /** True once the initial fetch has settled */
  hydrated: boolean;
  /** True when the jobs fetch failed (offline / misconfigured) */
  loadError: boolean;
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSave: (id: string) => void;
  postJob: (job: Job) => Promise<void>;
  applications: Application[];
  hasApplied: (jobId: string) => boolean;
  submitApplication: (app: Application) => Promise<void>;
}

const JobsContext = createContext<JobsContextValue | null>(null);

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — non-fatal
  }
}

export function JobsProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    // One-time hydration read: personal prefs live in localStorage,
    // which only exists on the client.
    /* eslint-disable react-hooks/set-state-in-effect */
    setSavedIds(readJSON<string[]>(SAVED_KEY, []));
    setApplications(readJSON<Application[]>(APPLIED_KEY, []));

    if (!supabase) {
      setLoadError(true);
      setHydrated(true);
      return;
    }
    /* eslint-enable react-hooks/set-state-in-effect */

    let cancelled = false;
    supabase
      .from("jobs")
      .select("*")
      .order("posted_at", { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setLoadError(true);
        } else {
          setJobs((data as JobRow[]).map(rowToJob));
        }
        setHydrated(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const toggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeJSON(SAVED_KEY, next);
      return next;
    });
  }, []);

  const postJob = useCallback(async (job: Job) => {
    if (!supabase) throw new Error("Database is not configured");
    const { error } = await supabase.from("jobs").insert(jobToRow(job));
    if (error) throw new Error(error.message);
    setJobs((prev) => [job, ...prev]);
  }, []);

  const hasApplied = useCallback(
    (jobId: string) => applications.some((a) => a.jobId === jobId),
    [applications]
  );

  const submitApplication = useCallback(async (app: Application) => {
    if (!supabase) throw new Error("Database is not configured");
    const { error } = await supabase.from("applications").insert({
      job_id: app.jobId,
      name: app.name,
      email: app.email,
      phone: app.phone,
      resume_url: app.resumeUrl,
      cover_letter: app.coverLetter,
      submitted_at: app.submittedAt,
    });
    if (error) throw new Error(error.message);
    // Keep a local copy so "Applied" badges and My Applications work
    setApplications((prev) => {
      const next = [...prev, app];
      writeJSON(APPLIED_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      jobs,
      hydrated,
      loadError,
      savedIds,
      isSaved,
      toggleSave,
      postJob,
      applications,
      hasApplied,
      submitApplication,
    }),
    [jobs, hydrated, loadError, savedIds, isSaved, toggleSave, postJob, applications, hasApplied, submitApplication]
  );

  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
}

export function useJobs(): JobsContextValue {
  const ctx = useContext(JobsContext);
  if (!ctx) throw new Error("useJobs must be used within JobsProvider");
  return ctx;
}
