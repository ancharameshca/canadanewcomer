import type { Metadata } from "next";
import ComingSoon from "@/components/site/ComingSoon";

export const metadata: Metadata = { title: "Contact & Community Resources — New2Calgary" };

export default function Page() {
  return (
    <ComingSoon
      title="Contact & Community Resources"
      blurb="Get in touch, and find settlement agencies and community organisations near you."
    />
  );
}
