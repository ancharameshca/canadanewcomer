// New2Calgary site content (copied from the Airo design). Edit text and links here;
// the page layout lives in src/app/page.tsx.

export const nav = [
  { label: "Home", href: "/" },
  { label: "Housing", href: "/housing" },
  { label: "Schools", href: "/schools" },
  { label: "Jobs", href: "/jobs" },
  { label: "Events", href: "/events" },
  { label: "Recreation", href: "/recreation" },
  { label: "Contact", href: "/contact" },
];

export type GuideIcon = "home" | "school" | "briefcase" | "calendar" | "tree";

export const guides: {
  key: string;
  title: string;
  short: string;
  summary: string;
  href: string;
  cta: string;
  icon: GuideIcon;
  badge?: string;
}[] = [
  {
    key: "housing",
    title: "Rental Housing",
    short: "Housing",
    summary: "Find your first home in Calgary — neighbourhoods, costs, tenant rights, and tips.",
    href: "https://www.rentfaster.ca/ab/calgary/",
    cta: "Browse listings",
    icon: "home",
    badge: "Start here",
  },
  {
    key: "schools",
    title: "Schools & Education",
    short: "Schools",
    summary: "Enrol your children and explore ESL and post-secondary options.",
    href: "/schools",
    cta: "Explore",
    icon: "school",
  },
  {
    key: "jobs",
    title: "Jobs & Employment",
    short: "Jobs",
    summary: "Job boards, credential recognition, and settlement employment services.",
    href: "/jobs",
    cta: "Explore",
    icon: "briefcase",
  },
  {
    key: "events",
    title: "Local Events",
    short: "Events",
    summary: "Community festivals, cultural celebrations, and things to do.",
    href: "/events",
    cta: "Explore",
    icon: "calendar",
  },
  {
    key: "recreation",
    title: "Recreation",
    short: "Recreation",
    summary: "Parks, recreation centres, and outdoor activities for the whole family.",
    href: "/recreation",
    cta: "Explore",
    icon: "tree",
  },
];

// Quick-link strip under the hero uses the in-site pages (Housing goes to /housing).
export const quickLinks = guides.map((g) => ({
  label: g.short,
  href: `/${g.key}`,
  icon: g.icon,
}));

export const checklist = [
  {
    title: "Social Insurance Number (SIN)",
    body: "Apply at a Service Canada centre or online. You need your SIN to work legally, pay taxes, and access government benefits.",
    cta: "Apply for SIN",
    href: "https://www.canada.ca/en/employment-social-development/services/sin.html",
  },
  {
    title: "Alberta Health Card (AHCIP)",
    body: "Apply for the Alberta Health Care Insurance Plan within 3 months of establishing residency. If you moved from outside Canada, you may be covered from the date you became a resident; if you moved from another province, coverage usually starts on the first day of the third month — consider private insurance for any gap.",
    cta: "Register for AHCIP",
    href: "https://www.alberta.ca/ahcip",
  },
  {
    title: "Open a Bank Account",
    body: "Most major Canadian banks offer newcomer banking packages with no monthly fees for the first year. Bring your passport and immigration documents.",
    cta: "Learn more",
    href: "/jobs",
  },
  {
    title: "Alberta Registry Services",
    body: "Visit an Alberta Registry agent to get your Alberta ID or driver's licence, register a vehicle, and access other provincial services.",
    cta: "Find a registry",
    href: "https://www.alberta.ca/ahcip-registry-locations",
  },
  {
    title: "Canada Child Benefit (CCB)",
    body: "If you have children under 18, apply for the CCB — a tax-free monthly payment to help with the cost of raising children in Canada.",
    cta: "Apply for CCB",
    href: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html",
  },
  {
    title: "File Your Taxes",
    body: "Even if you arrived mid-year, filing a tax return unlocks benefits like GST/HST credits and the CCB. Free tax clinics are available across Calgary.",
    cta: "Learn more",
    href: "/jobs",
  },
];

export const prPathways = [
  {
    title: "Express Entry",
    level: "Federal",
    body: "A points-based system (Comprehensive Ranking System) for skilled workers. Includes the Federal Skilled Worker, Canadian Experience Class, and Federal Skilled Trades programs.",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html",
  },
  {
    title: "Alberta Advantage Immigration Program (AAIP)",
    level: "Provincial",
    body: "Alberta's Provincial Nominee Program. Worker streams include Alberta Opportunity, Alberta Express Entry, Rural Renewal, and Tourism and Hospitality; there are also entrepreneur and graduate entrepreneur streams.",
    href: "https://www.alberta.ca/aaip",
  },
  {
    title: "Family Sponsorship",
    level: "Federal",
    body: "Canadian citizens and permanent residents can sponsor eligible family members — spouses, common-law partners, dependent children, and parents or grandparents.",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/family-sponsorship.html",
  },
  {
    title: "Caregiver Programs",
    level: "Federal",
    body: "Canada has run several caregiver pathways to PR. The Home Child Care Provider and Home Support Worker pilots closed in 2024, and the newer Home Care Worker Immigration pilots are also closed to new applications — check IRCC for the latest intake.",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/caregivers.html",
  },
];

export const prAllHref =
  "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada.html";

export const trust = [
  {
    title: "Local expertise",
    body: "Built by people who know Calgary — every resource is vetted and relevant to newcomers.",
  },
  {
    title: "All in one place",
    body: "Housing, schools, jobs, events, and recreation — no more searching across dozens of sites.",
  },
  {
    title: "Community-backed",
    body: "Shaped by the experiences of newcomers who've already made Calgary home.",
  },
];

// Shown in the footer and under the PR pathways. The site gives general information only.
export const disclaimer =
  "New2Calgary is an independent community guide. It is not affiliated with any government, and it gives general information only — not legal or immigration advice. Rules change; always check the official source before you act.";

// Public contact address shown in the footer, Contact and Privacy pages.
export const contactEmail = "info.new2calgary@gmail.com";
