import type { Metadata } from "next";
import ComingSoon from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Jobs & Employment — New2Calgary" };

export default function Page() {
  return (
    <ComingSoon
      title="Jobs & Employment"
      blurb="Job boards, credential recognition, and settlement employment services."
    />
  );
}
