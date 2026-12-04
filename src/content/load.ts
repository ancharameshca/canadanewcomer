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

/** Why the site is (or isn't) using the Sheet. Never contains the URL or key. */
export interface BackendStatus {
  configured: boolean; // both env vars present
  urlLooksRight: boolean; // https://script.google.com/macros/s/…/exec
  source: "sheet" | "sample";
  reason: string; // short machine-readable reason, "ok" when connected
  counts?: { personas: number; stages: number; services: number };
}

const BACKEND_ERRORS = new Set(["unauthorized", "unknown_action", "server_error"]);

export async function loadContentWithStatus(revalidate = 300): Promise<{ content: Content; status: BackendStatus }> {
  const url = (process.env.APPS_SCRIPT_URL ?? "").trim();
  const key = (process.env.APPS_SCRIPT_KEY ?? "").trim();
  const base = {
    configured: Boolean(url && key),
    urlLooksRight: /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url),
  };
  const fallback = (reason: string, err?: unknown) => {
    if (err !== undefined) console.error(`[content] falling back to sample content (${reason}):`, err);
    return { content: sampleContent, status: { ...base, source: "sample" as const, reason } };
  };
  if (!base.configured) return fallback("not_configured");

  let res: Response;
  try {
    res = await fetch(`${url}?action=content&key=${encodeURIComponent(key)}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(15_000), // Apps Script can be slow on a cold start
    });
  } catch (err) {
    return fallback(err instanceof Error && err.name === "TimeoutError" ? "timeout" : "network_error", err);
  }
  if (!res.ok) return fallback(`http_${res.status}`, res.statusText);

  let body: {
    ok?: boolean;
    error?: string;
    data?: { personas?: Row[]; stages?: Row[]; services?: Row[]; config?: Record<string, unknown> };
  };
  const text = await res.text();
  try {
    body = JSON.parse(text);
  } catch {
    // Usually a Google sign-in/error page: deployment access isn't "Anyone" or the URL is wrong.
    return fallback("not_json", text.slice(0, 120));
  }
  if (!body.ok || !body.data) {
    const e = String(body.error ?? "");
    return fallback(`backend_${BACKEND_ERRORS.has(e) ? e : "error"}`, e);
  }

  const personas = toPersonas(body.data.personas ?? []);
  const stages = toStages(body.data.stages ?? []);
  const services = toServices(body.data.services ?? [], new Set(stages.map((s) => s.id)));
  const counts = { personas: personas.length, stages: stages.length, services: services.length };
  if (!personas.length || !stages.length || !services.length) {
    const r = fallback("empty_tab", counts);
    return { ...r, status: { ...r.status, counts } };
  }

  const config: Record<string, string> = {};
  for (const [k, v] of Object.entries(body.data.config ?? {})) config[k] = str(v);

  return {
    content: { personas, stages, services, config, source: "sheet" },
    status: { ...base, source: "sheet", reason: "ok", counts },
  };
}

export async function loadContent(): Promise<Content> {
  return (await loadContentWithStatus()).content;
}
