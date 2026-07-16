"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Link2, Loader2, X } from "lucide-react";
import { Job } from "@/lib/types";
import { useJobs } from "@/lib/store";
import { useToast } from "./Toaster";
import { useConfetti } from "./Confetti";

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  resume?: string;
}

/** Accepts common share links: Google Drive, Dropbox, OneDrive, or any https URL. */
function isValidResumeUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

export function ApplyModal({ job, onClose }: { job: Job; onClose: () => void }) {
  const { submitApplication } = useJobs();
  const toast = useToast();
  const dialogRef = useRef<HTMLDivElement>(null);
  const confetti = useConfetti();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");

  // Close on Escape; trap initial focus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector("input")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = "Please enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address";
    if (!/^[+\d][\d\s-]{7,14}$/.test(phone.trim())) next.phone = "Enter a valid phone number";
    if (!isValidResumeUrl(resumeUrl))
      next.resume = "Paste a valid https link (Google Drive, Dropbox…)";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setState("submitting");
    try {
      await submitApplication({
        jobId: job.id,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        coverLetter: coverLetter.trim(),
        resumeUrl: resumeUrl.trim(),
        submittedAt: new Date().toISOString(),
      });
      setState("done");
    } catch {
      setState("idle");
      toast("Could not submit — please try again", "info");
    }
  };

  // Celebrate once the success screen mounts
  useEffect(() => {
    if (state === "done") confetti.fire();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const inputClass = (hasError?: string) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 dark:bg-zinc-800 ${
      hasError
        ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
        : "border-zinc-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700"
    }`;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="apply-title">
      <div className="animate-fade-in absolute inset-0 bg-zinc-950/50 backdrop-blur-sm" onClick={onClose} />
      {confetti.element}

      <div
        ref={dialogRef}
        className="animate-fade-up relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8 dark:bg-zinc-900"
      >
        {state === "done" ? (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-emerald-100 dark:bg-emerald-500/15">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="mt-5 text-xl font-bold">Application sent!</h2>
            <p className="mt-2 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
              Your application for <strong className="text-zinc-700 dark:text-zinc-200">{job.title}</strong> at{" "}
              <strong className="text-zinc-700 dark:text-zinc-200">{job.company}</strong> has been
              submitted. You can track it under <em>My applications</em>.
            </p>
            <button
              onClick={() => {
                toast("Application submitted successfully");
                onClose();
              }}
              className="mt-6 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="apply-title" className="text-lg font-bold">
                  Apply to {job.company}
                </h2>
                <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{job.title}</p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close application form"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="apply-name" className="mb-1.5 block text-sm font-medium">
                  Full name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="apply-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Faiz Ali"
                  className={inputClass(errors.name)}
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="apply-email" className="mb-1.5 block text-sm font-medium">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="apply-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass(errors.email)}
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="apply-phone" className="mb-1.5 block text-sm font-medium">
                    Phone <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="apply-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className={inputClass(errors.phone)}
                    aria-invalid={!!errors.phone}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="apply-resume" className="mb-1.5 block text-sm font-medium">
                  Resume link <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    id="apply-resume"
                    type="url"
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/…"
                    className={`${inputClass(errors.resume)} pl-10`}
                    aria-invalid={!!errors.resume}
                  />
                </div>
                {errors.resume ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.resume}</p>
                ) : (
                  <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                    Paste a shareable Google Drive / Dropbox link. Make sure link access is set to
                    “Anyone with the link”.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="apply-cover" className="mb-1.5 block text-sm font-medium">
                  Cover letter <span className="text-zinc-400">(optional)</span>
                </label>
                <textarea
                  id="apply-cover"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={4}
                  maxLength={1000}
                  placeholder="A few lines on why you're a great fit…"
                  className={`${inputClass()} resize-none`}
                />
                <p className="mt-1 text-right text-xs text-zinc-400">{coverLetter.length}/1000</p>
              </div>

              <button
                type="submit"
                disabled={state === "submitting"}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {state === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  "Submit application"
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
