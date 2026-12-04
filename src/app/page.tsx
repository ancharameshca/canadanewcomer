import Link from "next/link";
import Icon from "@/components/site/Icon";
import Photo from "@/components/site/Photo";
import SiteShell from "@/components/site/SiteShell";
import type { ImageSlot } from "@/content/images";
import { checklist, disclaimer, guides, prAllHref, prPathways, quickLinks, trust } from "@/content/site";

const isExternal = (href: string) => href.startsWith("http");

function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-sm font-semibold tracking-[0.2em] text-ember uppercase ${className}`}>{children}</p>
  );
}

export default function HomePage() {
  const [housing, ...otherGuides] = guides;
  const [schools, ...bottomGuides] = otherGuides;

  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative isolate flex min-h-[560px] items-center justify-center overflow-hidden md:min-h-[680px]">
        <div className="absolute inset-0 -z-20">
          <Photo slot="hero" priority sizes="100vw" />
        </div>
        <div className="absolute inset-0 -z-10 bg-brand/55" />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
          <Eyebrow>Welcome to Calgary</Eyebrow>
          <h1 className="mt-4 font-serif text-4xl leading-tight font-bold text-white sm:text-5xl md:text-6xl">
            Your Calgary starts here.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90 md:text-xl">
            Whether you&apos;re arriving from across the world or across the country, we&apos;ve got
            everything you need to settle in, find your footing, and feel at home in Calgary.
          </p>
          <Link
            href="/housing"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-ember-dark"
          >
            Explore Your Guide <Icon name="arrowRight" />
          </Link>
        </div>
      </section>

      {/* Quick links */}
      <nav aria-label="Guides" className="border-b border-gray-100">
        <ul className="mx-auto flex max-w-3xl justify-center gap-4 px-4 py-6 sm:gap-10">
          {quickLinks.map((q) => (
            <li key={q.href}>
              <Link href={q.href} className="group flex flex-col items-center gap-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-brand/20 bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                  <Icon name={q.icon} className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-body group-hover:text-brand">{q.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Guides */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-bold text-ink md:text-4xl">Everything you need, in one place</h2>
          <p className="mt-3 text-lg text-body">Explore the guides built specifically for newcomers to Calgary.</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <GuideCard guide={housing} large className="md:col-span-2 md:row-span-2 min-h-[320px] md:min-h-[400px]" />
          <GuideCard guide={schools} className="min-h-[200px] md:row-span-2" />
          {bottomGuides.map((g) => (
            <GuideCard key={g.key} guide={g} className="min-h-[200px]" />
          ))}
        </div>
      </section>

      {/* First-week checklist */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <div>
            <Eyebrow>First things first</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl font-bold text-ink md:text-4xl">Your first-week checklist</h2>
            <p className="mt-4 max-w-md text-body">
              Before anything else, these are the essential registrations every newcomer needs to complete in
              Calgary.
            </p>
            <ol className="mt-10 space-y-8">
              {checklist.map((item, i) => (
                <li key={item.title} className="flex gap-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-body">{item.body}</p>
                    <SmartLink
                      href={item.href}
                      className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
                    >
                      {item.cta}
                      {isExternal(item.href) && <Icon name="external" className="h-3.5 w-3.5" />}
                    </SmartLink>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-2xl shadow-xl lg:sticky lg:top-24 lg:h-[640px]">
            <Photo slot="settlement" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6">
              <p className="font-semibold text-white">Get your essentials sorted in week one.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PR pathways */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Looking ahead</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl font-bold text-ink md:text-4xl">Pathway to Permanent Residency</h2>
            <p className="mt-4 max-w-md text-body">
              Canada offers several routes to PR. Understanding your options early helps you plan your timeline and
              gather the right documents.
            </p>
          </div>
          <div className="relative h-56 overflow-hidden rounded-2xl shadow-lg md:h-64">
            <Photo slot="prPathway" />
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {prPathways.map((p) => (
            <article key={p.title} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-serif text-lg font-bold text-ink">{p.title}</h3>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    p.level === "Provincial" ? "bg-ember-soft text-ember" : "bg-brand-soft text-brand"
                  }`}
                >
                  {p.level}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-body">{p.body}</p>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                Learn more <Icon name="external" className="h-3.5 w-3.5" />
              </a>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href={prAllHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 font-semibold text-white shadow-md transition hover:bg-brand-dark"
          >
            Explore all PR pathways <Icon name="external" />
          </a>
          <p className="mx-auto mt-6 max-w-2xl text-xs leading-relaxed text-body">
            For immigration advice about your own situation, talk to a licensed immigration consultant (RCIC) or a
            lawyer. {disclaimer}
          </p>
        </div>
      </section>

      {/* Why trust */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="max-w-md font-serif text-3xl font-bold text-ink md:text-4xl">Why newcomers trust New2Calgary</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {trust.map((t, i) => (
            <div key={t.title}>
              <p className="font-serif text-5xl font-bold text-brand/15">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 font-serif text-xl font-bold text-ink">{t.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-body">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-brand">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>Not sure where to start?</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl font-bold text-white md:text-4xl">
              Every newcomer&apos;s journey is different.
            </h2>
            <p className="mt-4 text-white/85">
              Whether you arrived last week or last year, New2Calgary has the resources to help you take your next
              step with confidence.
            </p>
          </div>
          <Link
            href="/housing"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-7 py-3.5 font-semibold text-brand shadow-md transition hover:bg-brand-soft md:self-auto"
          >
            Get the full guide <Icon name="arrowRight" />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}

function GuideCard({
  guide,
  large = false,
  className = "",
}: {
  guide: (typeof guides)[number];
  large?: boolean;
  className?: string;
}) {
  const external = isExternal(guide.href);
  return (
    <SmartLink
      href={guide.href}
      className={`group relative isolate flex overflow-hidden rounded-2xl shadow-md transition hover:shadow-xl ${className}`}
    >
      <div className="absolute inset-0 -z-20 transition duration-500 group-hover:scale-105">
        <Photo slot={guide.key as ImageSlot} sizes={large ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"} />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
      <div className={`mt-auto ${large ? "p-7" : "p-5"}`}>
        {guide.badge && (
          <span className="mb-3 inline-block rounded-full bg-ember px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase">
            {guide.badge}
          </span>
        )}
        <h3 className={`font-serif font-bold text-white ${large ? "text-3xl" : "text-xl"}`}>{guide.title}</h3>
        <p className={`mt-1.5 text-white/85 ${large ? "max-w-md" : "text-sm"}`}>{guide.summary}</p>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white">
          {guide.cta} <Icon name={external ? "external" : "arrowRight"} className="h-3.5 w-3.5" />
        </span>
      </div>
    </SmartLink>
  );
}
