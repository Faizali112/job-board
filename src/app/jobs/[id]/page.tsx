import type { Metadata } from "next";
import { JobPageClient } from "./JobPageClient";

// Jobs live in Supabase, so detail pages resolve on the client.
export const metadata: Metadata = {
  title: "Job details",
};

export default async function JobPage(props: PageProps<"/jobs/[id]">) {
  const { id } = await props.params;
  return <JobPageClient id={id} />;
}
