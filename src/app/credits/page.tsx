import type { Metadata } from "next";
import SiteShell from "@/components/site/SiteShell";
import { images } from "@/content/images";

export const metadata: Metadata = { title: "Photo credits — New2Calgary" };

export default function CreditsPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl font-bold text-ink">Photo credits</h1>
        <p className="mt-4 text-body">
          Photos on this site come from Wikimedia Commons and are used under the licences below. Some have been
          resized or cropped.
        </p>
        <ul className="mt-10 divide-y divide-gray-200">
          {Object.values(images).map(({ credit }) => (
            <li key={credit.source} className="py-4 text-sm text-body">
              <a href={credit.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
                {credit.title}
              </a>{" "}
              by {credit.author}, licensed under{" "}
              <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                {credit.license}
              </a>
              .
            </li>
          ))}
        </ul>
      </section>
    </SiteShell>
  );
}
