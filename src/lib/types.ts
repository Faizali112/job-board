export type JobType = "Full-time" | "Part-time" | "Contract" | "Internship";
export type Workplace = "Remote" | "Hybrid" | "On-site";
export type Experience = "Entry" | "Mid" | "Senior" | "Lead";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  workplace: Workplace;
  type: JobType;
  experience: Experience;
  /** Annual salary range in ₹ lakhs (LPA) */
  salaryMin: number;
  salaryMax: number;
  tags: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  postedAt: string; // ISO date
  featured?: boolean;
  applicants: number;
  /** Hue (0-360) used to generate the company avatar gradient */
  logoHue: number;
}

export interface Application {
  jobId: string;
  name: string;
  email: string;
  phone: string;
  coverLetter: string;
  /** Link to the candidate's resume (Google Drive, Dropbox, etc.) */
  resumeUrl: string;
  submittedAt: string;
}

export interface Filters {
  query: string;
  location: string;
  types: JobType[];
  workplaces: Workplace[];
  experiences: Experience[];
  minSalary: number;
  sort: "newest" | "salary-high" | "salary-low" | "relevance";
}

export const DEFAULT_FILTERS: Filters = {
  query: "",
  location: "",
  types: [],
  workplaces: [],
  experiences: [],
  minSalary: 0,
  sort: "newest",
};
