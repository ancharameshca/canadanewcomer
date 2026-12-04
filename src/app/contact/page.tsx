import type { Metadata } from "next";
import ComingSoon from "@/components/site/ComingSoon";
import { contactEmail } from "@/content/site";

export const metadata: Metadata = { title: "Contact & Community Resources — New2Calgary" };

export default function Page() {
  return (
    <ComingSoon
      title="Contact & Community Resources"
      blurb="Get in touch, and find settlement agencies and community organisations near you."
    >
      <p className="mt-6 text-body">
        Questions or suggestions? Email us at{" "}
        <a href={`mailto:${contactEmail}`} className="font-semibold text-brand hover:underline">
          {contactEmail}
        </a>
        .
      </p>
    </ComingSoon>
  );
}
