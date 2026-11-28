"use client";

import { useEffect, useMemo, useState } from "react";
import {
  personas,
  stages,
  servicesFor,
  stageForDays,
  type PersonaId,
  type Priority,
  type Service,
  type StageId,
} from "@/content/sample";

// Everything personal stays on this device (SPEC.md §9): persona, landing date and done ticks.
const PROFILE_KEY = "nh.profile.v1";
const DONE_KEY = "nh.done.v1";

interface Profile {
  persona: PersonaId;
  landingDate: string; // YYYY-MM-DD
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysSince(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const start = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((today - start) / 86_400_000));
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing or storage blocked: the app still works for this visit.
  }
}

export default function HubApp() {
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    setProfile(readJSON<Profile | null>(PROFILE_KEY, null));
    setDone(readJSON<string[]>(DONE_KEY, []));
    setMounted(true);
  }, []);

  function saveProfile(p: Profile | null) {
    setProfile(p);
    if (p) writeJSON(PROFILE_KEY, p);
    else {
      try {
        localStorage.removeItem(PROFILE_KEY);
      } catch {}
    }
  }

  function toggleDone(id: string) {
    setDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeJSON(DONE_KEY, next);
      return next;
    });
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <span className="text-lg font-semibold tracking-tight">
            <span className="text-accent">Newcomer</span> Hub
          </span>
          {profile && (
            <button
              onClick={() => saveProfile(null)}
              className="text-sm text-muted underline-offset-4 hover:underline"
            >
              Change my answers
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-16 pt-6">
        {!mounted ? null : profile ? (
          <Home profile={profile} done={done} onToggle={toggleDone} />
        ) : (
          <Welcome onDone={saveProfile} />
        )}
      </main>

      <footer className="mx-auto max-w-2xl px-4 pb-10 text-xs text-muted">
        Beta · Sample content, not yet reviewed. Your answers stay on this device.
      </footer>
    </div>
  );
}

/* ---------------- Welcome pre-check ---------------- */

function Welcome({ onDone }: { onDone: (p: Profile) => void }) {
  const [persona, setPersona] = useState<PersonaId | null>(null);
  const [landingDate, setLandingDate] = useState(todayISO());

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Ramesh A Welcome to Canada 🇨🇦</h1>
      <p className="mt-2 text-muted">
        Two quick questions so we show what matters to you first.
      </p>

      <section className="mt-8">
        <h2 className="font-medium">1. What brings you here?</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {personas.map((p) => (
            <button
              key={p.id}
              onClick={() => setPersona(p.id)}
              className={`rounded-xl border px-3 py-3 text-left text-sm transition ${
                persona === p.id
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-surface hover:border-accent"
              }`}
            >
              <span className="mr-1.5 text-lg">{p.emoji}</span>
              {p.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-medium">2. When did you land?</h2>
        <input
          type="date"
          value={landingDate}
          max={todayISO()}
          onChange={(e) => setLandingDate(e.target.value || todayISO())}
          className="mt-3 w-full rounded-xl border border-border bg-surface px-3 py-3 sm:w-auto"
        />
      </section>

      <button
        disabled={!persona}
        onClick={() => persona && onDone({ persona, landingDate })}
        className="mt-10 w-full rounded-xl bg-accent px-4 py-3.5 font-medium text-white transition disabled:opacity-40"
      >
        Show my plan
      </button>
    </div>
  );
}

/* ---------------- Home ---------------- */

const priorityLabel: Record<Priority, string> = {
  critical: "Do now",
  soon: "Do soon",
  later: "When ready",
};

function Home({
  profile,
  done,
  onToggle,
}: {
  profile: Profile;
  done: string[];
  onToggle: (id: string) => void;
}) {
  const persona = personas.find((p) => p.id === profile.persona)!;
  const days = daysSince(profile.landingDate);
  const currentStage = stageForDays(days);
  const [openStage, setOpenStage] = useState<StageId>(currentStage);

  const mine = useMemo(() => servicesFor(profile.persona), [profile.persona]);
  const critical = mine.filter((s) => s.priority === "critical");
  const criticalDone = critical.filter((s) => done.includes(s.id)).length;
  const pct = critical.length ? Math.round((criticalDone / critical.length) * 100) : 0;

  const stageIndex = stages.findIndex((s) => s.id === currentStage);
  const earlierStages = stages.slice(0, stageIndex).map((s) => s.id);
  const stillToDo = critical.filter((s) => earlierStages.includes(s.stage) && !done.includes(s.id));

  const intro = (
    <div>
      <p className="text-sm text-muted">
        {persona.emoji} {persona.label} · {days === 0 ? "Landed today" : `Day ${days} in Canada`}
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">
        {persona.show_settling_stages ? "Your settling-in plan" : "Your trip"}
      </h1>
      <div className="mt-4 rounded-xl border border-border bg-surface p-4">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium">Must-do steps</span>
          <span className="text-muted">
            {criticalDone} of {critical.length} done
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-accent-soft">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );

  // Visitors and business travellers get one flat list, no settling stages (SPEC.md §4).
  if (!persona.show_settling_stages) {
    return (
      <div>
        {intro}
        <ServiceList items={mine} done={done} onToggle={onToggle} />
      </div>
    );
  }

  const inStage = mine.filter((s) => s.stage === openStage);

  return (
    <div>
      {intro}

      {stillToDo.length > 0 && (
        <section className="mt-6 rounded-xl border border-critical/30 bg-critical-soft p-4">
          <h2 className="text-sm font-semibold text-critical">Still to do from earlier</h2>
          <ServiceList items={stillToDo} done={done} onToggle={onToggle} compact />
        </section>
      )}

      <nav className="mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Stages">
        {stages.map((s) => (
          <button
            key={s.id}
            onClick={() => setOpenStage(s.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${
              openStage === s.id
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface hover:border-accent"
            }`}
          >
            {s.label}
            {s.id === currentStage && <span className="ml-1.5">•</span>}
          </button>
        ))}
      </nav>
      <p className="mt-2 text-xs text-muted">
        {stages.find((s) => s.id === openStage)!.hint}
        {openStage === currentStage && " · you are here"}
      </p>

      <ServiceList items={inStage} done={done} onToggle={onToggle} />
    </div>
  );
}

function ServiceList({
  items,
  done,
  onToggle,
  compact = false,
}: {
  items: Service[];
  done: string[];
  onToggle: (id: string) => void;
  compact?: boolean;
}) {
  const order: Priority[] = ["critical", "soon", "later"];
  const sorted = [...items].sort((a, b) => order.indexOf(a.priority) - order.indexOf(b.priority));

  if (sorted.length === 0) {
    return <p className="mt-4 text-sm text-muted">Nothing here for you yet.</p>;
  }

  return (
    <ul className={compact ? "mt-2 space-y-2" : "mt-4 space-y-3"}>
      {sorted.map((s) => {
        const isDone = done.includes(s.id);
        return (
          <li
            key={s.id}
            className={`flex gap-3 rounded-xl border border-border bg-surface p-4 ${isDone ? "opacity-60" : ""}`}
          >
            <button
              onClick={() => onToggle(s.id)}
              aria-label={isDone ? `Mark "${s.title}" not done` : `Mark "${s.title}" done`}
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm text-white ${
                isDone ? "border-accent bg-accent" : "border-border"
              }`}
            >
              {isDone ? "✓" : ""}
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={`font-medium ${isDone ? "line-through" : ""}`}>{s.title}</h3>
                {!compact && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      s.priority === "critical"
                        ? "bg-critical-soft text-critical"
                        : "bg-accent-soft text-accent"
                    }`}
                  >
                    {priorityLabel[s.priority]}
                  </span>
                )}
              </div>
              {!compact && <p className="mt-1 text-sm text-muted">{s.summary}</p>}
              {!compact && s.url && (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm font-medium text-accent hover:underline"
                >
                  Official page →
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
