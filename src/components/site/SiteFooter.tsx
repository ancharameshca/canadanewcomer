import Link from "next/link";
import { contactEmail, disclaimer } from "@/content/site";
import Icon from "./Icon";

const settleIn = [
  { label: "Rental Housing", href: "/housing" },
  { label: "Schools & Education", href: "/schools" },
  { label: "Jobs & Employment", href: "/jobs" },
];
const explore = [
  { label: "Local Events", href: "/events" },
  { label: "Recreation", href: "/recreation" },
  { label: "Community Resources", href: "/contact" },
];

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="font-serif text-sm font-bold tracking-wide text-white uppercase">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-white/85 hover:text-white hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SiteFooter() {
  return (
    <footer className="bg-brand text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <Link href="/" aria-label="New2Calgary home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo.png" alt="New2Calgary" width={160} height={30} className="h-7 w-auto" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/85">
              Your trusted guide to settling in Calgary — housing, schools, jobs, events, and more.
            </p>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-white/75">
              <Icon name="pin" className="h-3.5 w-3.5" /> Calgary, Alberta, Canada
            </p>
            <p className="mt-2 text-xs text-white/75">
              <a href={`mailto:${contactEmail}`} className="hover:text-white hover:underline">
                {contactEmail}
              </a>
            </p>
          </div>
          <Column title="Settle in" links={settleIn} />
          <Column title="Explore" links={explore} />
        </div>
        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-white/70">{disclaimer}</p>
        <div className="mt-6 flex flex-col gap-2 border-t border-white/20 pt-6 text-xs text-white/75 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} New2Calgary. Made with care for newcomers.</p>
          <p className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-white hover:underline">
              We count visits anonymously
            </Link>
            <Link href="/credits" className="hover:text-white hover:underline">
              Photo credits
            </Link>
            <span>new2calgary.ca</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
