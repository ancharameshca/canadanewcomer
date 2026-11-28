// Built-in fallback content. Used when the Google Sheet is not connected yet
// (APPS_SCRIPT_URL unset) or cannot be reached, so the site never goes blank.
// The live content lives in the Sheet; backend/Code.gs seeds the Sheet with this same list.

import type { Content, Persona, Service, Stage } from "./types";

const personas: Persona[] = [
  { id: "work", label: "Came for a job", icon: "💼", order: 1, show_settling_stages: true },
  { id: "study", label: "Student", icon: "🎓", order: 2, show_settling_stages: true },
  { id: "family", label: "Joined family", icon: "👨‍👩‍👧", order: 3, show_settling_stages: true },
  { id: "pr", label: "Permanent resident", icon: "🏠", order: 4, show_settling_stages: true },
  { id: "visit", label: "Visiting / tourist", icon: "🧳", order: 5, show_settling_stages: false },
  { id: "business", label: "Business trip", icon: "🤝", order: 6, show_settling_stages: false },
  { id: "other", label: "Something else", icon: "✨", order: 7, show_settling_stages: true },
];

const stages: Stage[] = [
  { id: "d0", label: "Day 0", sub: "Your first 2 days", day_from: 0, day_to: 2, order: 1 },
  { id: "d1", label: "Week 1", sub: "Days 3 – 7", day_from: 3, day_to: 7, order: 2 },
  { id: "w2", label: "Month 1", sub: "Days 8 – 30", day_from: 8, day_to: 30, order: 3 },
  { id: "m2", label: "Beyond", sub: "After your first month", day_from: 31, day_to: null, order: 4 },
];

const settlers = ["work", "study", "family", "pr", "other"];
const visitors = ["visit", "business"];

const services: Service[] = [
  { id: "phone-sim", title: "Get a Canadian phone number", summary: "A local SIM or eSIM so banks, employers and landlords can reach you.", stage: "d0", priority: "critical", audience: "all", sort: 1 },
  { id: "temp-stay", title: "Confirm where you sleep tonight", summary: "Have your first address written down — you'll need it for almost every form.", stage: "d0", priority: "critical", audience: settlers, sort: 2 },
  { id: "transit", title: "Get around: transit card", summary: "Buy a transit card for your city instead of paying cash fares.", stage: "d0", priority: "soon", audience: "all", sort: 3 },
  { id: "emergency", title: "Know the emergency numbers", summary: "911 for emergencies. 811 for non-urgent health advice in most provinces.", stage: "d0", priority: "critical", audience: "all", sort: 4 },
  { id: "travel-insurance", title: "Check your travel insurance", summary: "Visitors aren't covered by provincial health plans — keep your policy handy.", stage: "d0", priority: "critical", audience: visitors, sort: 5 },
  { id: "sin", title: "Apply for your SIN", summary: "Your Social Insurance Number is needed to work and to get paid.", stage: "d1", priority: "critical", audience: ["work", "study", "pr", "family", "other"], url: "https://www.canada.ca/en/employment-social-development/services/sin.html", sort: 1 },
  { id: "bank", title: "Open a bank account", summary: "Most big banks have newcomer packages with no monthly fees for a year.", stage: "d1", priority: "critical", audience: settlers, sort: 2 },
  { id: "health-card", title: "Apply for your provincial health card", summary: "In Ontario this is OHIP. Apply in person at ServiceOntario with your documents.", stage: "d1", priority: "critical", audience: settlers, sort: 3 },
  { id: "local-sights", title: "Things to see nearby", summary: "A short list of free places worth a visit in your city.", stage: "d1", priority: "later", audience: visitors, sort: 4 },
  { id: "housing", title: "Find longer-term housing", summary: "How renting works, what a lease includes, and red flags to avoid.", stage: "w2", priority: "critical", audience: settlers, sort: 1 },
  { id: "credit", title: "Start building credit history", summary: "A secured credit card used lightly is the usual first step.", stage: "w2", priority: "soon", audience: settlers, sort: 2 },
  { id: "family-doctor", title: "Register for a family doctor", summary: "Join your province's waitlist early — it can take a while.", stage: "w2", priority: "soon", audience: settlers, sort: 3 },
  { id: "school", title: "Enrol children in school", summary: "Contact your local school board to register.", stage: "w2", priority: "critical", audience: ["family", "pr"], sort: 4 },
  { id: "drivers-licence", title: "Exchange your driver's licence", summary: "Some countries' licences can be exchanged; others need a road test.", stage: "m2", priority: "soon", audience: settlers, sort: 1 },
  { id: "taxes", title: "File your first tax return", summary: "Filing unlocks benefits like the GST/HST credit, even with low income.", stage: "m2", priority: "soon", audience: settlers, sort: 2 },
  { id: "community", title: "Meet your community", summary: "Newcomer centres, language classes and local groups.", stage: "m2", priority: "later", audience: "all", sort: 3 },
];

export const sampleContent: Content = {
  personas,
  stages,
  services,
  config: { site_name: "Newcomer Hub" },
  source: "sample",
};
