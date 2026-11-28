// Shapes mirror the Google Sheet tabs (SPEC.md §6). Column names are kept as-is.

export type Priority = "critical" | "soon" | "later";

export interface Persona {
  id: string;
  label: string;
  icon: string;
  order: number;
  show_settling_stages: boolean;
}

export interface Stage {
  id: string;
  label: string;
  sub: string;
  day_from: number;
  day_to: number | null; // null = open-ended
  order: number;
}

export interface Service {
  id: string;
  title: string;
  summary: string;
  stage: string;
  priority: Priority;
  audience: string[] | "all";
  url?: string;
  sort: number;
}

export interface Content {
  personas: Persona[];
  stages: Stage[];
  services: Service[];
  config: Record<string, string>;
  source: "sheet" | "sample";
}

export function stageForDays(stages: Stage[], days: number): string {
  for (const s of stages) {
    if (days >= s.day_from && (s.day_to === null || days <= s.day_to)) return s.id;
  }
  return stages[stages.length - 1]?.id ?? "";
}

export function servicesFor(services: Service[], persona: string): Service[] {
  return services.filter((s) => s.audience === "all" || s.audience.includes(persona));
}
