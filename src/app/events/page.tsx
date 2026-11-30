import type { Metadata } from "next";
import ComingSoon from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Local Events — New2Calgary" };

export default function Page() {
  return (
    <ComingSoon
      title="Local Events"
      blurb="Community festivals, cultural celebrations, and things to do."
    />
  );
}
