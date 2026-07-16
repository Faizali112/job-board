import type { Metadata } from "next";
import { ApplicationsClient } from "./ApplicationsClient";

export const metadata: Metadata = {
  title: "My applications",
  description: "Track the jobs you have applied to on HireBase.",
};

export default function ApplicationsPage() {
  return <ApplicationsClient />;
}
