import type { Metadata } from "next";
import HubApp from "@/components/HubApp";
import { loadContent } from "@/content/load";

export const metadata: Metadata = { title: "My settling-in plan — New2Calgary" };

// Personalised Day 0 → Beyond plan (content from the Google Sheet; see docs/BACKEND_SETUP.md).
// Not linked from the main navigation yet. Re-reads the Sheet at most every 5 minutes.
export const revalidate = 300;

export default async function Page() {
  const content = await loadContent();
  return <HubApp content={content} />;
}
