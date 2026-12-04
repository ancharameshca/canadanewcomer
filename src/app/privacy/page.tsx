import type { Metadata } from "next";
import SiteShell from "@/components/site/SiteShell";
import { contactEmail } from "@/content/site";

export const metadata: Metadata = { title: "Privacy — New2Calgary" };

export default function PrivacyPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl font-bold text-ink">Privacy</h1>
        <p className="mt-4 text-body">
          We built New2Calgary to collect as little as possible. We don&apos;t ask for your name, email, phone number,
          documents or immigration status, and our visit counts never include your IP address.
        </p>

        <h2 className="mt-10 font-serif text-2xl font-bold text-ink">What stays on your device</h2>
        <p className="mt-3 text-body">
          If you use the settling-in plan, your answers (why you came, the date you landed) and the steps you tick off
          are saved only in your own browser. Clear your browser data and they&apos;re gone.
        </p>

        <h2 className="mt-10 font-serif text-2xl font-bold text-ink">What we count</h2>
        <p className="mt-3 text-body">
          To learn whether the site is useful, we count visits anonymously. Your browser makes up a random ID that
          isn&apos;t linked to you (kept in your browser&apos;s storage and a first-party cookie called{" "}
          <code>nh_aid</code>), and sends it with a few simple events: that you visited, that you finished the
          welcome questions, and which plan steps you marked done. With those events we may record the general reason
          you picked (for example &ldquo;Student&rdquo;) and your settling stage (for example &ldquo;Week 1&rdquo;) —
          never your landing date. We use this only to count visitors, repeat visitors and how many people come back.
        </p>
        <p className="mt-3 text-body">
          If your browser sends the Global Privacy Control signal, we don&apos;t count you at all.
        </p>

        <h2 className="mt-10 font-serif text-2xl font-bold text-ink">Where it&apos;s kept</h2>
        <p className="mt-3 text-body">
          The anonymous counts are stored in a private Google Sheet that only the site owner can open. The site is
          hosted on Vercel which, like any web host, may keep short-lived technical logs (such as IP addresses)
          to run and protect the service. We don&apos;t sell or share this data and we don&apos;t use advertising trackers.
        </p>

        <h2 className="mt-10 font-serif text-2xl font-bold text-ink">Questions</h2>
        <p className="mt-3 text-body">
          Email{" "}
          <a href={`mailto:${contactEmail}`} className="font-semibold text-brand hover:underline">
            {contactEmail}
          </a>
          .
        </p>
      </section>
    </SiteShell>
  );
}
