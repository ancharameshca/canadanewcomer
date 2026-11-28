// Server-only: fetches live content from the Apps Script backend (SPEC.md §7.1).
// The Apps Script URL and key are server env vars and never reach the browser.
// Any problem (not configured, network error, bad data) falls back to sample content.

import { sampleContent } from "./sample";
import type { Content, Persona, Priority, Service, Stage } from "./types";

type Row = Record<string, unknown>;

const PRIORITIES: Priority[] = ["critical", "soon", "later"];

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
const num = (v: unknown, fallback: number) => {
  const s = str(v);
  if (s === "") return fallback;
  const n = Number(s);
  return Number.isFinite(n) ? n : fallback;
};
const bool = (v: unknown) => ["true", "yes", "y", "1"].includes(str(v).toLowerCase());
const csv = (v: unknown) =>
  str(v)
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

function toPersonas(rows: Row[]): Persona[] {
  return rows
    .filter((r) => str(r.id) && str(r.label))
    .map((r, i) => ({
      id: str(r.id),
      label: str(r.label),
      icon: str(r.icon),
      order: num(r.order, i + 1),
      show_settling_stages: bool(r.show_settling_stages),
    }))
    .sort((a, b) => a.order - b.order);
}

function toStages(rows: Row[]): Stage[] {
  return rows
    .filter((r) => str(r.id) && str(r.label) && str(r.day_from) !== "")
    .map((r, i) => ({
      id: str(r.id),
      label: str(r.label),
      sub: str(r.sub),
      day_from: num(r.day_from, 0),
      day_to: str(r.day_to) === "" ? null : num(r.day_to, 0),
      order: num(r.order, i + 1),
    }))
    .sort((a, b) => a.order - b.order);
}

function toServices(rows: Row[], stageIds: Set<string>): Service[] {
  return rows
    .map((r, i) => {
      const priority = str(r.priority).toLowerCase() as Priority;
      const audience = csv(r.audience).map((a) => a.toLowerCase());
      return {
        id: str(r.id),
        title: str(r.title),
        summary: str(r.summary),
        stage: str(r.stage),
        priority,
        audience: audience.length === 0 || audience.includes("all") ? ("all" as const) : audience,
        url: str(r.url) || undefined,
        sort: num(r.sort, i + 1),
      };
    })
    .filter((s) => s.id && s.title && stageIds.has(s.stage) && PRIORITIES.includes(s.priority))
    .sort((a, b) => a.sort - b.sort);
}

export async function loadContent(): Promise<Content> {
  const url = process.env.APPS_SCRIPT_URL;
  const key = process.env.APPS_SCRIPT_KEY;
  if (!url || !key) return sampleContent;

  try {
    const res = await fetch(`${url}?action=content&key=${encodeURIComponent(key)}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    const body = (await res.json()) as {
      ok?: boolean;
      data?: { personas?: Row[]; stages?: Row[]; services?: Row[]; config?: Record<string, unknown> };
    };
    if (!body.ok || !body.data) throw new Error("backend returned ok=false");

    const personas = toPersonas(body.data.personas ?? []);
    const stages = toStages(body.data.stages ?? []);
    const services = toServices(body.data.services ?? [], new Set(stages.map((s) => s.id)));
    if (!personas.length || !stages.length || !services.length) {
      throw new Error("a required tab is empty or invalid");
    }

    const config: Record<string, string> = {};
    for (const [k, v] of Object.entries(body.data.config ?? {})) config[k] = str(v);

    return { personas, stages, services, config, source: "sheet" };
  } catch (err) {
    console.error("[content] falling back to sample content:", err);
    return sampleContent;
  }
}
