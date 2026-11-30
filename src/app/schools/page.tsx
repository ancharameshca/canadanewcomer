import type { Metadata } from "next";
import ComingSoon from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Schools & Education — New2Calgary" };

export default function Page() {
  return (
    <ComingSoon
      title="Schools & Education"
      blurb="Enrol your children and explore ESL and post-secondary options."
    />
  );
}
