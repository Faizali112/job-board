import type { Metadata } from "next";
import { PostJobClient } from "./PostJobClient";

export const metadata: Metadata = {
  title: "Post a job",
  description: "Publish a job opening on HireBase in minutes.",
};

export default function PostJobPage() {
  return <PostJobClient />;
}
