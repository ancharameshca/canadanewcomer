import HubApp from "@/components/HubApp";
import { loadContent } from "@/content/load";

// Re-read the Sheet at most every 5 minutes (ISR). Edits show up within ~5–10 minutes.
export const revalidate = 300;

export default async function Page() {
  const content = await loadContent();
  return <HubApp content={content} />;
}
