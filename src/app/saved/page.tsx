import type { Metadata } from "next";
import { SavedJobsClient } from "./SavedJobsClient";

export const metadata: Metadata = {
  title: "Saved jobs",
  description: "Jobs you have bookmarked on HireBase.",
};

export default function SavedPage() {
  return <SavedJobsClient />;
}
