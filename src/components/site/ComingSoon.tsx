import Link from "next/link";
import Icon from "./Icon";
import SiteShell from "./SiteShell";

export default function ComingSoon({
  title,
  blurb,
  children,
}: {
  title: string;
  blurb: string;
  children?: React.ReactNode;
}) {
  return (
    <SiteShell>
      <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="text-sm font-semibold tracking-[0.2em] text-ember uppercase">Coming soon</p>
        <h1 className="mt-3 font-serif text-4xl font-bold text-ink">{title}</h1>
        <p className="mt-4 text-lg text-body">{blurb}</p>
        <p className="mt-2 text-body">We&apos;re putting this guide together now. Check back soon.</p>
        {children}
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark"
        >
          Back to home <Icon name="arrowRight" />
        </Link>
      </section>
    </SiteShell>
  );
}
