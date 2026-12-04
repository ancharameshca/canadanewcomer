// Anonymous visit counting (SPEC.md §8). Browser-only.
// The ID is random (UUID v4) and not derived from anything about the person.
// We send only: the random ID, the event name, and coarse context
// (service id, stage, persona, region). Never names, emails, dates or documents.

export type EventName = "landing" | "welcome_done" | "view_service" | "start_service" | "complete_service";

export interface TrackFields {
  service_id?: string;
  stage?: string;
  persona?: string;
}

interface QueuedEvent extends TrackFields {
  anon_id: string;
  event: EventName;
}

const ID_KEY = "nh.anon.v1";
const COOKIE = "nh_aid";
const ENDPOINT = "/api/event";
const FLUSH_MS = 3000;
const MAX_BATCH = 20;

const queue: QueuedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

function optedOut() {
  // Respect the Global Privacy Control signal.
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

function anonId(): string {
  let id = "";
  try {
    id = localStorage.getItem(ID_KEY) ?? "";
  } catch {}
  if (!id) id = document.cookie.match(/(?:^|; )nh_aid=([0-9a-f-]{36})/)?.[1] ?? "";
  if (!id) id = crypto.randomUUID();
  try {
    localStorage.setItem(ID_KEY, id);
  } catch {}
  document.cookie = `${COOKIE}=${id}; Max-Age=${60 * 60 * 24 * 400}; Path=/; SameSite=Lax; Secure`;
  return id;
}

function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  while (queue.length) {
    const body = JSON.stringify({ events: queue.splice(0, MAX_BATCH) });
    const sent = navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }));
    if (!sent) {
      fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(
        () => {},
      );
    }
  }
}

export function track(event: EventName, fields: TrackFields = {}) {
  if (typeof window === "undefined" || optedOut()) return;
  try {
    queue.push({ anon_id: anonId(), event, ...fields }); // region is not asked yet → "unknown"
    if (!listening) {
      listening = true;
      document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush());
      window.addEventListener("pagehide", flush);
    }
    if (queue.length >= MAX_BATCH) flush();
    else if (!timer) timer = setTimeout(flush, FLUSH_MS);
  } catch {
    // Counting must never break the site.
  }
}

/** `landing` once per browser session (tab group), not on every page. */
export function trackLanding() {
  try {
    if (sessionStorage.getItem("nh.landed")) return;
    sessionStorage.setItem("nh.landed", "1");
  } catch {}
  track("landing");
}
