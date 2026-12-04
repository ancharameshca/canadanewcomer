// POST /api/event (SPEC.md §7.2): accepts up to 20 anonymous events from the browser,
// keeps only allow-listed fields, and forwards them to the Apps Script backend.
// The IP address is used only for in-memory rate limiting and is never stored or forwarded.

import { NextResponse, type NextRequest } from "next/server";

const EVENTS = new Set(["landing", "welcome_done", "view_service", "start_service", "complete_service"]);
const ANON_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/;
const MAX_BATCH = 20;
const MAX_BODY = 8_000;

// Best-effort per-instance limit: 60 events per IP per minute.
const LIMIT = 60;
const WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; reset: number }>();

function allow(ip: string, n: number) {
  const now = Date.now();
  if (hits.size > 5_000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { count: n, reset: now + WINDOW_MS });
    return n <= LIMIT;
  }
  h.count += n;
  return h.count <= LIMIT;
}

const slug = (v: unknown) => (typeof v === "string" && SLUG.test(v) ? v : "");

function clean(raw: unknown) {
  if (!raw || typeof raw !== "object") return null;
  const e = raw as Record<string, unknown>;
  if (typeof e.anon_id !== "string" || !ANON_ID.test(e.anon_id)) return null;
  if (typeof e.event !== "string" || !EVENTS.has(e.event)) return null;
  return {
    anon_id: e.anon_id,
    event: e.event,
    service_id: slug(e.service_id),
    stage: slug(e.stage),
    persona: slug(e.persona),
    region: typeof e.region === "string" && /^[A-Z]{2}$/.test(e.region) ? e.region : "unknown",
  };
}

export async function POST(req: NextRequest) {
  const text = await req.text();
  if (text.length > MAX_BODY) return NextResponse.json({ ok: false }, { status: 413 });

  let events: ReturnType<typeof clean>[] = [];
  try {
    const body = JSON.parse(text) as { events?: unknown };
    if (Array.isArray(body.events)) events = body.events.slice(0, MAX_BATCH).map(clean);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const valid = events.filter((e): e is NonNullable<typeof e> => e !== null);
  if (!valid.length) return NextResponse.json({ ok: false }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allow(ip, valid.length)) return NextResponse.json({ ok: false }, { status: 429 });

  const url = process.env.APPS_SCRIPT_URL;
  const key = process.env.APPS_SCRIPT_KEY;
  if (!url || !key) return NextResponse.json({ ok: true, stored: false }, { status: 202 }); // backend not connected yet

  try {
    const res = await fetch(`${url}?action=event&key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // Apps Script reads the raw body
      body: JSON.stringify({ events: valid }),
      signal: AbortSignal.timeout(8_000),
    });
    const data = (await res.json()) as { ok?: boolean };
    if (!data.ok) throw new Error("backend rejected events");
    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (err) {
    console.error("event forward failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
