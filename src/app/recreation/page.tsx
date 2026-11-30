import type { Metadata } from "next";
import ComingSoon from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Recreation — New2Calgary" };

export default function Page() {
  return (
    <ComingSoon
      title="Recreation"
      blurb="Parks, recreation centres, and outdoor activities for the whole family."
    />
  );
}
