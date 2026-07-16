"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Rocket } from "lucide-react";
import { Experience, Job, JobType, Workplace } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { useJobs } from "@/lib/store";
import { useToast } from "@/components/Toaster";

const JOB_TYPES: JobType[] = ["Full-time", "Part-time", "Contract", "Internship"];
const WORKPLACES: Workplace[] = ["Remote", "Hybrid", "On-site"];
const EXPERIENCES: Experience[] = ["Entry", "Mid", "Senior", "Lead"];

interface FormState {
  title: string;
  company: string;
  location: string;
  type: JobType;
  workplace: Workplace;
  experience: Experience;
  salaryMin: string;
  salaryMax: string;
  tags: string;
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
}

const EMPTY: FormState = {
  title: "",
  company: "",
  location: "",
  type: "Full-time",
  workplace: "On-site",
  experience: "Mid",
  salaryMin: "",
  salaryMax: "",
  tags: "",
  description: "",
  responsibilities: "",
  requirements: "",
  benefits: "",
};

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-xs text-rose-500">{msg}</p> : null;
}

export function PostJobClient() {
  const router = useRouter();
  const { postJob, jobs } = useJobs();
  const toast = useToast();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.title.trim().length < 3) next.title = "Job title is required";
    if (form.company.trim().length < 2) next.company = "Company name is required";
    if (form.location.trim().length < 2) next.location = "Location is required";
    const min = Number(form.salaryMin);
    const max = Number(form.salaryMax);
    if (!form.salaryMin || Number.isNaN(min) || min <= 0) next.salaryMin = "Enter a valid amount";
    if (!form.salaryMax || Number.isNaN(max) || max <= 0) next.salaryMax = "Enter a valid amount";
    if (!next.salaryMin && !next.salaryMax && max < min)
      next.salaryMax = "Must be ≥ minimum salary";
    if (form.description.trim().length < 40)
      next.description = "Describe the role in at least 40 characters";
    if (lines(form.responsibilities).length < 2)
      next.responsibilities = "Add at least 2 responsibilities (one per line)";
    if (lines(form.requirements).length < 2)
      next.requirements = "Add at least 2 requirements (one per line)";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast("Please fix the highlighted fields", "info");
      return;
    }
    setSubmitting(true);

    const base = slugify(`${form.title}-${form.company}`);
    let id = base;
    let n = 2;
    while (jobs.some((j) => j.id === id)) id = `${base}-${n++}`;

    const job: Job = {
      id,
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      workplace: form.workplace,
      type: form.type,
      experience: form.experience,
      salaryMin: Number(form.salaryMin),
      salaryMax: Number(form.salaryMax),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 6),
      description: form.description.trim(),
      responsibilities: lines(form.responsibilities),
      requirements: lines(form.requirements),
      benefits: lines(form.benefits).length
        ? lines(form.benefits)
        : ["Competitive compensation"],
      postedAt: new Date().toISOString(),
      applicants: 0,
      logoHue: Math.abs(
        form.company.split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)
      ) % 360,
    };

    try {
      await postJob(job);
      toast("Job published — it's live on the board!");
      router.push(`/jobs/${job.id}`);
    } catch {
      setSubmitting(false);
      toast("Could not publish — please try again", "info");
    }
  };

  const inputClass = (err?: string) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 dark:bg-zinc-800 ${
      err
        ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
        : "border-zinc-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700"
    }`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
          <Rocket className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Post a job</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Your listing appears on the board instantly.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-6">
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Basics</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="pj-title" className="mb-1.5 block text-sm font-medium">
                Job title <span className="text-rose-500">*</span>
              </label>
              <input
                id="pj-title"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Senior React Developer"
                className={inputClass(errors.title)}
              />
              <Err msg={errors.title} />
            </div>
            <div>
              <label htmlFor="pj-company" className="mb-1.5 block text-sm font-medium">
                Company <span className="text-rose-500">*</span>
              </label>
              <input
                id="pj-company"
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
                placeholder="e.g. Acme Corp"
                className={inputClass(errors.company)}
              />
              <Err msg={errors.company} />
            </div>
            <div>
              <label htmlFor="pj-location" className="mb-1.5 block text-sm font-medium">
                Location <span className="text-rose-500">*</span>
              </label>
              <input
                id="pj-location"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Hyderabad, Telangana"
                className={inputClass(errors.location)}
              />
              <Err msg={errors.location} />
            </div>

            <div>
              <label htmlFor="pj-type" className="mb-1.5 block text-sm font-medium">
                Job type
              </label>
              <select
                id="pj-type"
                value={form.type}
                onChange={(e) => set("type", e.target.value as JobType)}
                className={inputClass()}
              >
                {JOB_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pj-workplace" className="mb-1.5 block text-sm font-medium">
                Workplace
              </label>
              <select
                id="pj-workplace"
                value={form.workplace}
                onChange={(e) => set("workplace", e.target.value as Workplace)}
                className={inputClass()}
              >
                {WORKPLACES.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pj-exp" className="mb-1.5 block text-sm font-medium">
                Experience level
              </label>
              <select
                id="pj-exp"
                value={form.experience}
                onChange={(e) => set("experience", e.target.value as Experience)}
                className={inputClass()}
              >
                {EXPERIENCES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pj-tags" className="mb-1.5 block text-sm font-medium">
                Skills <span className="text-zinc-400">(comma-separated, max 6)</span>
              </label>
              <input
                id="pj-tags"
                value={form.tags}
                onChange={(e) => set("tags", e.target.value)}
                placeholder="React, TypeScript, Node.js"
                className={inputClass()}
              />
            </div>

            <div>
              <label htmlFor="pj-smin" className="mb-1.5 block text-sm font-medium">
                Min salary (₹ LPA) <span className="text-rose-500">*</span>
              </label>
              <input
                id="pj-smin"
                type="number"
                min={1}
                step="0.5"
                value={form.salaryMin}
                onChange={(e) => set("salaryMin", e.target.value)}
                placeholder="12"
                className={inputClass(errors.salaryMin)}
              />
              <Err msg={errors.salaryMin} />
            </div>
            <div>
              <label htmlFor="pj-smax" className="mb-1.5 block text-sm font-medium">
                Max salary (₹ LPA) <span className="text-rose-500">*</span>
              </label>
              <input
                id="pj-smax"
                type="number"
                min={1}
                step="0.5"
                value={form.salaryMax}
                onChange={(e) => set("salaryMax", e.target.value)}
                placeholder="20"
                className={inputClass(errors.salaryMax)}
              />
              <Err msg={errors.salaryMax} />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Details</h2>
          <div className="mt-5 space-y-5">
            <div>
              <label htmlFor="pj-desc" className="mb-1.5 block text-sm font-medium">
                Role description <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="pj-desc"
                rows={4}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="What does the team do? Why is this role exciting?"
                className={`${inputClass(errors.description)} resize-none`}
              />
              <Err msg={errors.description} />
            </div>
            <div>
              <label htmlFor="pj-resp" className="mb-1.5 block text-sm font-medium">
                Responsibilities <span className="text-rose-500">*</span>{" "}
                <span className="text-zinc-400">(one per line)</span>
              </label>
              <textarea
                id="pj-resp"
                rows={4}
                value={form.responsibilities}
                onChange={(e) => set("responsibilities", e.target.value)}
                placeholder={"Build and ship features\nReview code and mentor juniors"}
                className={`${inputClass(errors.responsibilities)} resize-none`}
              />
              <Err msg={errors.responsibilities} />
            </div>
            <div>
              <label htmlFor="pj-req" className="mb-1.5 block text-sm font-medium">
                Requirements <span className="text-rose-500">*</span>{" "}
                <span className="text-zinc-400">(one per line)</span>
              </label>
              <textarea
                id="pj-req"
                rows={4}
                value={form.requirements}
                onChange={(e) => set("requirements", e.target.value)}
                placeholder={"3+ years with React\nStrong TypeScript skills"}
                className={`${inputClass(errors.requirements)} resize-none`}
              />
              <Err msg={errors.requirements} />
            </div>
            <div>
              <label htmlFor="pj-benefits" className="mb-1.5 block text-sm font-medium">
                Benefits <span className="text-zinc-400">(optional, one per line)</span>
              </label>
              <textarea
                id="pj-benefits"
                rows={3}
                value={form.benefits}
                onChange={(e) => set("benefits", e.target.value)}
                placeholder={"Health insurance\nRemote-friendly"}
                className={`${inputClass()} resize-none`}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Publishing…
            </>
          ) : (
            "Publish job"
          )}
        </button>
        <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
          Your listing is published instantly and visible to everyone browsing the board.
        </p>
      </form>
    </div>
  );
}
