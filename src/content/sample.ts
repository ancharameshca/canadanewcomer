// Sample content for the UI-only phase.
// Later this moves to the Google Sheet (Services / Stages / Personas tabs, see SPEC.md §6)
// and is fetched from the Apps Script backend. Keep the shapes here identical to the Sheet columns.

export type PersonaId = "work" | "study" | "family" | "pr" | "visit" | "business" | "other";
export type StageId = "d0" | "d1" | "w2" | "m2";
export type Priority = "critical" | "soon" | "later";

export interface Persona {
  id: PersonaId;
  label: string;
  emoji: string;
  show_settling_stages: boolean;
}

export interface Stage {
  id: StageId;
  label: string;
  hint: string;
  min_day: number;
  max_day: number | null;
}

export interface Service {
  id: string;
  title: string;
  summary: string;
  stage: StageId;
  priority: Priority;
  audience: PersonaId[] | "all";
  url?: string;
}

export const personas: Persona[] = [
  { id: "work", label: "Came for a job", emoji: "💼", show_settling_stages: true },
  { id: "study", label: "Student", emoji: "🎓", show_settling_stages: true },
  { id: "family", label: "Joined family", emoji: "👨‍👩‍👧", show_settling_stages: true },
  { id: "pr", label: "Permanent resident", emoji: "🏠", show_settling_stages: true },
  { id: "visit", label: "Visiting / tourist", emoji: "🧳", show_settling_stages: false },
  { id: "business", label: "Business trip", emoji: "🤝", show_settling_stages: false },
  { id: "other", label: "Something else", emoji: "✨", show_settling_stages: true },
];

export const stages: Stage[] = [
  { id: "d0", label: "Day 0", hint: "Your first 2 days", min_day: 0, max_day: 2 },
  { id: "d1", label: "Week 1", hint: "Days 3 – 7", min_day: 3, max_day: 7 },
  { id: "w2", label: "Month 1", hint: "Days 8 – 30", min_day: 8, max_day: 30 },
  { id: "m2", label: "Beyond", hint: "After your first month", min_day: 31, max_day: null },
];

const settlers: PersonaId[] = ["work", "study", "family", "pr", "other"];
const visitors: PersonaId[] = ["visit", "business"];

export const services: Service[] = [
  // Day 0
  { id: "phone-sim", title: "Get a Canadian phone number", summary: "A local SIM or eSIM so banks, employers and landlords can reach you.", stage: "d0", priority: "critical", audience: "all" },
  { id: "temp-stay", title: "Confirm where you sleep tonight", summary: "Have your first address written down — you'll need it for almost every form.", stage: "d0", priority: "critical", audience: settlers },
  { id: "transit", title: "Get around: transit card", summary: "Buy a transit card for your city instead of paying cash fares.", stage: "d0", priority: "soon", audience: "all" },
  { id: "emergency", title: "Know the emergency numbers", summary: "911 for emergencies. 811 for non-urgent health advice in most provinces.", stage: "d0", priority: "critical", audience: "all" },
  { id: "travel-insurance", title: "Check your travel insurance", summary: "Visitors aren't covered by provincial health plans — keep your policy handy.", stage: "d0", priority: "critical", audience: visitors },

  // Week 1
  { id: "sin", title: "Apply for your SIN", summary: "Your Social Insurance Number is needed to work and to get paid.", stage: "d1", priority: "critical", audience: ["work", "study", "pr", "family", "other"], url: "https://www.canada.ca/en/employment-social-development/services/sin.html" },
  { id: "bank", title: "Open a bank account", summary: "Most big banks have newcomer packages with no monthly fees for a year.", stage: "d1", priority: "critical", audience: settlers },
  { id: "health-card", title: "Apply for your provincial health card", summary: "In Ontario this is OHIP. Apply in person at ServiceOntario with your documents.", stage: "d1", priority: "critical", audience: settlers },
  { id: "local-sights", title: "Things to see nearby", summary: "A short list of free places worth a visit in your city.", stage: "d1", priority: "later", audience: visitors },

  // Month 1
  { id: "housing", title: "Find longer-term housing", summary: "How renting works, what a lease includes, and red flags to avoid.", stage: "w2", priority: "critical", audience: settlers },
  { id: "credit", title: "Start building credit history", summary: "A secured credit card used lightly is the usual first step.", stage: "w2", priority: "soon", audience: settlers },
  { id: "family-doctor", title: "Register for a family doctor", summary: "Join your province's waitlist early — it can take a while.", stage: "w2", priority: "soon", audience: settlers },
  { id: "school", title: "Enrol children in school", summary: "Contact your local school board to register.", stage: "w2", priority: "critical", audience: ["family", "pr"] },

  // Beyond
  { id: "drivers-licence", title: "Exchange your driver's licence", summary: "Some countries' licences can be exchanged; others need a road test.", stage: "m2", priority: "soon", audience: settlers },
  { id: "taxes", title: "File your first tax return", summary: "Filing unlocks benefits like the GST/HST credit, even with low income.", stage: "m2", priority: "soon", audience: settlers },
  { id: "community", title: "Meet your community", summary: "Newcomer centres, language classes and local groups.", stage: "m2", priority: "later", audience: "all" },
];

export function stageForDays(days: number): StageId {
  for (const s of stages) {
    if (days >= s.min_day && (s.max_day === null || days <= s.max_day)) return s.id;
  }
  return "d0";
}

export function servicesFor(persona: PersonaId): Service[] {
  return services.filter((s) => s.audience === "all" || s.audience.includes(persona));
}
