import { useMemo, useState } from "react";
import { CalendarPro, type CalendarProEvent } from "@usedevhooks/ui-pro";
import { useToast } from "@usedevhooks/ui";
import { ModuleHeader } from "../../components/ModuleHeader";
import { makeMeetings } from "../../demos/data";

const DAY = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "short" });
const TIME = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
const TONE: Record<CalendarProEvent["status"], "ok" | "warn" | "danger" | undefined> = { CONFIRMED: "ok", TENTATIVE: "warn", CANCELLED: "danger", RESCHEDULED: undefined };
const label = (s: string) => s[0] + s.slice(1).toLowerCase();

export default function CalendarModule() {
  const [events, setEvents] = useState<CalendarProEvent[]>(makeMeetings);
  const [tab, setTab] = useState<"planner" | "agenda">("planner");
  const { addToast } = useToast();
  const sorted = useMemo(() => [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt)), [events]);
  const upNext = useMemo(() => sorted.filter((e) => e.status !== "CANCELLED" && new Date(e.endsAt).getTime() >= Date.now()).slice(0, 3), [sorted]);
  const days = useMemo(() => {
    const m = new Map<string, CalendarProEvent[]>();
    sorted.forEach((e) => { const k = DAY.format(new Date(e.startsAt)); m.set(k, [...(m.get(k) ?? []), e]); });
    return [...m.entries()];
  }, [sorted]);

  return (
    <article className="doc wide" aria-labelledby="page-title">
      <ModuleHeader title="Calendar" lead="CalendarPro with week and month views, plus an agenda list built from the same events. Create, confirm, cancel or delete a meeting and both views update."
        uses={[{ name: "CalendarPro", to: "/components/CalendarPro" }, { name: "Toast", to: "/components/Toast" }]} />

      <section aria-labelledby="h-next" style={{ marginTop: 16 }}>
        <h2 id="h-next" style={{ font: "600 15px/20px var(--font)", margin: "0 0 8px" }}>Up next</h2>
        {upNext.length === 0 ? <p style={{ color: "var(--ink2)", margin: 0 }}>Nothing coming up.</p> : (
          <div className="tiles" style={{ marginBottom: 0 }}>
            {upNext.map((e) => (
              <dl className="tile" key={e.id}>
                <dt>{DAY.format(new Date(e.startsAt))}, {TIME.format(new Date(e.startsAt))}</dt>
                <dd style={{ font: "600 15px/22px var(--font)", margin: "4px 0 0" }}>{e.title}<small><span className="dot" data-tone={TONE[e.status]} />{label(e.status)}{e.location ? `, ${e.location}` : ""}</small></dd>
              </dl>
            ))}
          </div>
        )}
      </section>

      <div className="chips" role="group" aria-label="View" style={{ marginTop: 24 }}>
        <button type="button" className="chip" aria-pressed={tab === "planner"} onClick={() => setTab("planner")}>Planner (week and month)</button>
        <button type="button" className="chip" aria-pressed={tab === "agenda"} onClick={() => setTab("agenda")}>Agenda</button>
      </div>

      {tab === "planner" ? (
        <div className="scroll-x" role="region" aria-label="Calendar" tabIndex={0}>
        <CalendarPro
          events={events} title="Dispatch calendar" description="Meetings, customer visits and training"
          onCreate={(d) => { setEvents((cur) => [...cur, { id: Date.now(), ...d, organiser: "Meena Kumar", attendees: [], mine: true }]); addToast({ type: "success", message: `Created: ${d.title}` }); }}
          onStatusChange={(e, status) => { setEvents((cur) => cur.map((x) => (x.id === e.id ? { ...x, status } : x))); addToast({ type: "info", message: `${e.title}: ${label(status)}` }); }}
          onDelete={(e) => { setEvents((cur) => cur.filter((x) => x.id !== e.id)); addToast({ type: "warning", message: `Deleted: ${e.title}` }); }}
          onReminder={({ event, type }) => addToast({ type: "info", message: type === "start" ? `Starting: ${event.title}` : `Soon: ${event.title}` })}
        />
        </div>
      ) : (
        <section className="panel" aria-label="Agenda">
          {days.map(([day, list]) => (
            <div key={day}>
              <h3 style={{ margin: 0, padding: "8px 16px", font: "600 12px/16px var(--font)", color: "var(--ink2)", background: "var(--surf2)", borderBottom: "1px solid var(--line)" }}>{day}</h3>
              <ul className="sitemap">
                {list.map((e) => (
                  <li key={e.id} style={{ gridTemplateColumns: "140px minmax(0, 1fr) auto" }}>
                    <span className="num" style={{ color: "var(--ink2)" }}>{TIME.format(new Date(e.startsAt))} to {TIME.format(new Date(e.endsAt))}</span>
                    <span><strong>{e.title}</strong><span style={{ color: "var(--ink2)" }}>{e.location ? `, ${e.location}` : ""}</span></span>
                    <span><span className="dot" data-tone={TONE[e.status]} />{label(e.status)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {days.length === 0 && <p style={{ padding: 16, margin: 0, color: "var(--ink2)" }}>No events.</p>}
        </section>
      )}
    </article>
  );
}
