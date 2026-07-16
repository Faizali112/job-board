import { Job } from "./types";

/** "₹18–28 LPA" — compact Indian salary formatting */
export function formatSalary(job: Job): string {
  const fmt = (n: number) => (Number.isInteger(n) ? n.toString() : n.toFixed(1));
  return `₹${fmt(job.salaryMin)}–${fmt(job.salaryMax)} LPA`;
}

/** "2 days ago", "3 weeks ago" */
export function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
}

/** Company initials for the avatar, e.g. "TechNova" → "TN" */
export function initials(company: string): string {
  const words = company.split(/[\s-]+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  const caps = company.replace(/[^A-Z]/g, "");
  if (caps.length >= 2) return caps.slice(0, 2);
  return company.slice(0, 2).toUpperCase();
}

/** URL-safe slug from a job title + company */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function isNew(iso: string): boolean {
  return Date.now() - new Date(iso).getTime() < 3 * 24 * 60 * 60 * 1000;
}
