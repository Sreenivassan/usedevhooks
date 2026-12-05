import { useMemo, useRef, useState } from "react";
import {
  addDays, dateKey, durationLabel, findConflicts, startOfWeek, timeLabel, whenLabel,
  useCalendar, useCamera, useEventReminders, useHotkeys, useResizeObserver,
  type CameraPhoto, type CalendarEventBase,
} from "@usedevhooks/hooks-pro";
import type { HookDoc } from "../types";
import { Demo, Log, Stat, Stats, fmtRs, useLog } from "../demos/kit";

const PKG = "@usedevhooks/hooks-pro";

/* ------------------------------------------------------- useResizeObserver */
function UseResizeObserverDemo() {
  const [box, setBox] = useState<"content-box" | "border-box">("content-box");
  const [on, setOn] = useState(true);
  const { ref, width, height, entry } = useResizeObserver<HTMLDivElement>({ box, enabled: on });
  const outer = entry?.borderBoxSize?.[0];
  const layout = width >= 420 ? "wide: 3 columns" : width >= 260 ? "medium: 2 columns" : "narrow: 1 column";
  const cols = width >= 420 ? 3 : width >= 260 ? 2 : 1;
  return (
    <Demo title="Drag the bottom-right corner of the box" hint="Container-driven layout: the columns change with the box width, not the window width.">
      <div className="row">
        <label className="row" style={{ gap: 6 }}>
          <span>box</span>
          <select className="field" value={box} onChange={(e) => setBox(e.target.value as typeof box)} aria-label="Box model">
            <option value="content-box">content-box</option>
            <option value="border-box">border-box</option>
          </select>
        </label>
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} />
          <span>enabled</span>
        </label>
      </div>
      <div
        ref={ref}
        style={{ resize: "both", overflow: "auto", width: "100%", maxWidth: "100%", minWidth: 160, height: 150, minHeight: 90, padding: 12, border: "1px solid var(--line2)", borderRadius: "var(--r2)", background: "var(--surf2)" }}
      >
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 8 }}>
          {["Orders", "Invoices", "Returns"].map((t) => (
            <div key={t} style={{ padding: 8, border: "1px solid var(--line)", borderRadius: "var(--r1)", background: "var(--surf)" }}>{t}</div>
          ))}
        </div>
      </div>
      <Stats>
        <Stat label="width" value={`${Math.round(width)} px`} />
        <Stat label="height" value={`${Math.round(height)} px`} />
        <Stat label="layout chosen" value={layout} />
        <Stat label="entry.borderBoxSize (outer, with padding)" value={outer ? `${Math.round(outer.inlineSize)} × ${Math.round(outer.blockSize)} px` : "null"} />
      </Stats>
    </Demo>
  );
}

/* --------------------------------------------------------------- useHotkeys */
function UseHotkeysDemo() {
  const { lines, push, clear } = useLog(10);
  const [enabled, setEnabled] = useState(true);
  const [inForms, setInForms] = useState(false);
  const [count, setCount] = useState(0);

  useHotkeys("mod+j", () => push("mod+j: open command palette"), { enabled, enableOnFormTags: inForms });
  useHotkeys("shift+?", () => push("shift+?: show shortcut help"), { enabled, enableOnFormTags: inForms });
  useHotkeys(["arrowup", "w"], () => { setCount((c) => c + 1); push("arrowup / w: increment"); }, { enabled, enableOnFormTags: inForms });
  useHotkeys(["arrowdown", "s"], () => { setCount((c) => c - 1); push("arrowdown / s: decrement"); }, { enabled, enableOnFormTags: inForms });

  return (
    <Demo title="Press the shortcuts listed below" hint="Try Ctrl+J or ⌘J, Shift+?, ↑ ↓, W and S. Then focus the text box and try again: by default shortcuts are ignored while typing.">
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li><kbd>mod</kbd>+<kbd>J</kbd> (⌘ on macOS, Ctrl elsewhere; bound as "mod+j")</li>
        <li><kbd>Shift</kbd>+<kbd>?</kbd> (bound as "shift+?")</li>
        <li><kbd>↑</kbd> or <kbd>W</kbd> to add, <kbd>↓</kbd> or <kbd>S</kbd> to subtract (bound as "arrowup" and "arrowdown")</li>
      </ul>
      <div className="row">
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          <span>enabled</span>
        </label>
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={inForms} onChange={(e) => setInForms(e.target.checked)} />
          <span>enableOnFormTags</span>
        </label>
        <input className="field" placeholder="Type here to test form tags" aria-label="Test input" style={{ minWidth: 200 }} />
        <button className="btn btn-sm" type="button" onClick={clear}>Clear log</button>
      </div>
      <Stats><Stat label="counter" value={count} /></Stats>
      <Log lines={lines} />
    </Demo>
  );
}

/* -------------------------------------------------------------- calendar data */
interface Appt extends CalendarEventBase {
  status: "CONFIRMED" | "CANCELLED";
  owner: string;
  amount?: number;
}
const midnight = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();
const at = (dayOffset: number, h: number, m = 0) => { const d = addDays(midnight, dayOffset); d.setHours(h, m, 0, 0); return d.toISOString(); };
const APPTS: Appt[] = [
  { id: 1, title: "Dealer payment review", startsAt: at(0, 10), endsAt: at(0, 11, 30), owner: "Meena", status: "CONFIRMED", amount: 1250000, location: "Chennai office" },
  { id: 2, title: "Stock audit, warehouse 2", startsAt: at(0, 11), endsAt: at(0, 12), owner: "Karthik", status: "CONFIRMED", location: "Coimbatore" },
  { id: 3, title: "Vendor negotiation", startsAt: at(1, 15), endsAt: at(1, 16, 30), owner: "Meena", status: "CONFIRMED", amount: 4500000 },
  { id: 4, title: "Festival offer planning", startsAt: at(2, 9), endsAt: at(2, 10), owner: "Divya", status: "CANCELLED" },
  { id: 5, title: "Quarterly close", startsAt: at(3, 10), endsAt: at(5, 17), owner: "Karthik", status: "CONFIRMED", amount: 125000000 },
  { id: 7, title: "Night shift handover", startsAt: at(0, 23), endsAt: at(0, 23, 45), owner: "Divya", status: "CONFIRMED" },
  { id: 6, title: "Driver onboarding", startsAt: at(-1, 14), endsAt: at(-1, 15), owner: "Divya", status: "CONFIRMED" },
];
const FILTERS = { owner: (e: Appt) => e.owner, status: (e: Appt) => e.status };
const BOOKED = (e: Appt) => e.status !== "CANCELLED";

/* -------------------------------------------------------------- useCalendar */
function UseCalendarDemo() {
  const cal = useCalendar<Appt>({ events: APPTS, filterBy: FILTERS, countsAsBooked: BOOKED, initialView: "month", weekStartsOn: 1, maxChipsPerDay: 2 });
  const days = cal.view === "month" ? cal.monthDays : cal.weekDays;
  const curMonth = cal.cursor.getMonth();
  const money = cal.visibleEvents.reduce((t, e) => t + (BOOKED(e) ? e.amount ?? 0 : 0), 0);

  return (
    <Demo title="A working month and week calendar built on the headless state">
      <div className="row">
        <button className="btn" type="button" onClick={cal.prev} aria-label="Previous">‹</button>
        <button className="btn" type="button" onClick={cal.goToday}>Today</button>
        <button className="btn" type="button" onClick={cal.next} aria-label="Next">›</button>
        <strong style={{ minWidth: 190 }}>{cal.title}</strong>
        <div className="row" role="group" aria-label="View" style={{ gap: 0 }}>
          {(["month", "week"] as const).map((v) => (
            <button key={v} type="button" className="btn" aria-pressed={cal.view === v} onClick={() => cal.setView(v)}
              style={{ background: cal.view === v ? "var(--surf3, var(--surf2))" : undefined, fontWeight: cal.view === v ? 600 : 400 }}>{v}</button>
          ))}
        </div>
        <input className="field" placeholder="Search events…" value={cal.search} onChange={(e) => cal.setSearch(e.target.value)} aria-label="Search events" style={{ flex: 1, minWidth: 140 }} />
      </div>
      <div className="row">
        <span>Owner:</span>
        {(cal.filterOptions.owner ?? []).map((o) => (
          <label key={o} className="row" style={{ gap: 4 }}>
            <input type="checkbox" checked={(cal.filters.owner ?? []).includes(o)} onChange={() => cal.toggleFilterValue("owner", o)} />
            <span>{o}</span>
          </label>
        ))}
        {cal.hasActiveFilters && <button className="btn btn-sm" type="button" onClick={cal.clearFilters}>Clear filters</button>}
      </div>

      <div role="group" aria-label={`${cal.title} calendar`} style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 1, background: "var(--line)", border: "1px solid var(--line)", borderRadius: "var(--r2)", overflow: "hidden" }}>
        {cal.weekdayLabels.map((w) => <div key={w} style={{ padding: "4px 6px", background: "var(--surf2)", color: "var(--ink2)", fontSize: 11 }}>{w}</div>)}
        {days.map((d) => {
          const key = dateKey(d);
          const cell = cal.getMonthCell(key);
          const outside = cal.view === "month" && d.getMonth() !== curMonth;
          const today = key === cal.todayKey;
          const shown = cal.view === "month" ? cell.events : cal.getDayEvents(key);
          return (
            <div key={key} style={{ minHeight: cal.view === "month" ? 74 : 110, padding: 4, background: outside ? "var(--surf2)" : "var(--surf)", outline: today ? "2px solid var(--accent)" : undefined, outlineOffset: -2 }}>
              <div style={{ fontSize: 11, color: "var(--ink2)" }}>{d.getDate()}</div>
              {shown.map((e) => (
                <button key={e.id} type="button" onClick={() => cal.select(e)} title={e.title}
                  style={{ display: "block", width: "100%", textAlign: "left", margin: "2px 0", padding: "1px 4px", border: 0, borderRadius: 3, fontSize: 11, cursor: "pointer", color: "var(--ink)", background: e.status === "CANCELLED" ? "var(--surf3, var(--surf2))" : "color-mix(in srgb, var(--accent) 22%, var(--surf))", textDecoration: e.status === "CANCELLED" ? "line-through" : undefined, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {cal.conflictIds.has(e.id) ? "! " : ""}{timeLabel(e.startsAt)} {e.title}
                </button>
              ))}
              {cal.view === "month" && cell.overflow > 0 && <div style={{ fontSize: 11, color: "var(--ink2)" }}>+{cell.overflow} more</div>}
            </div>
          );
        })}
      </div>

      <ul aria-label="Events in view" style={{ margin: 0, paddingLeft: 18 }}>
        {cal.visibleEvents.map((e) => (
          <li key={e.id} style={{ textDecoration: e.status === "CANCELLED" ? "line-through" : undefined }}>
            {cal.conflictIds.has(e.id) ? "(clash) " : ""}{e.title}, {whenLabel(e.startsAt, e.endsAt)}
          </li>
        ))}
        {cal.visibleEvents.length === 0 && <li style={{ listStyle: "none", marginLeft: -18, color: "var(--ink2)" }}>No events match.</li>}
      </ul>
      <Stats>
        <Stat label="events in view" value={cal.stats.count} />
        <Stat label="booked time" value={durationLabel(cal.stats.bookedMinutes)} />
        <Stat label="conflicts (!)" value={cal.stats.conflicts} />
        <Stat label="booked value in view" value={fmtRs(money)} />
        <Stat label="up next" value={cal.upNext.length ? cal.upNext.map((e) => e.title).join(", ") : "nothing today"} />
      </Stats>
      {cal.selected && (
        <p className="callout" role="status" style={{ margin: 0 }}>
          <strong>{cal.selected.title}</strong> · {whenLabel(cal.selected.startsAt, cal.selected.endsAt)} · {cal.selected.owner}
          {cal.selected.amount ? ` · ${fmtRs(cal.selected.amount)}` : ""}{" "}
          <button className="btn btn-sm" type="button" onClick={() => cal.select(null)}>Close</button>
        </p>
      )}
      <div className="row">
        <button className="btn btn-sm" type="button" onClick={() => { const blob = new Blob([cal.toCsv()], { type: "text/csv" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "events.csv"; a.click(); URL.revokeObjectURL(a.href); }}>toCsv() download</button>
      </div>
    </Demo>
  );
}

/* ------------------------------------------------------- useEventReminders */
function UseEventRemindersDemo() {
  const [clock, setClock] = useState(() => { const d = new Date(); d.setSeconds(0, 0); return d; });
  const clockRef = useRef(clock);
  clockRef.current = clock;
  const base = useRef(clock.getTime());
  const events = useMemo<CalendarEventBase[]>(() => {
    const t = (min: number) => new Date(base.current + min * 60000).toISOString();
    return [
      { id: "a", title: "Dealer payment review", startsAt: t(6), endsAt: t(36) },
      { id: "b", title: "Stock audit call", startsAt: t(12), endsAt: t(42) },
    ];
  }, []);
  const { lines, push, clear } = useLog(12);
  const [paused, setPaused] = useState(false);

  const { reset } = useEventReminders({
    events, leadMinutes: [5, 0], intervalMs: 400, enabled: !paused, now: () => clockRef.current,
    onReminder: ({ event, type, minutesUntil }) =>
      push(type === "start" ? `STARTING NOW: ${event.title}` : `${event.title} starts in ${minutesUntil} min`),
  });
  const elapsed = Math.round((clock.getTime() - base.current) / 60000);

  return (
    <Demo title="A virtual clock drives the reminders (so you do not wait)" hint="Two events start in 6 and 12 minutes on the virtual clock. With leadMinutes [5, 0] each fires twice: 5 minutes before and at start.">
      <Stats>
        <Stat label="virtual time" value={clock.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} />
        <Stat label="minutes elapsed" value={elapsed} />
      </Stats>
      <div className="row">
        {[1, 5, 10].map((m) => (
          <button key={m} className="btn" type="button" onClick={() => setClock((c) => new Date(c.getTime() + m * 60000))}>+{m} min</button>
        ))}
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={paused} onChange={(e) => setPaused(e.target.checked)} />
          <span>enabled: false</span>
        </label>
        <button className="btn" type="button" onClick={() => { reset(); push("reset(): reminders can fire again"); }}>reset()</button>
        <button className="btn" type="button" onClick={() => { setClock(new Date(base.current)); reset(); clear(); }}>Restart demo</button>
      </div>
      <Log lines={lines} />
    </Demo>
  );
}

/* ---------------------------------------------------------------- useCamera */
function UseCameraDemo() {
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [width, setWidth] = useState(1280);
  const [shots, setShots] = useState<CameraPhoto[]>([]);
  const cam = useCamera({ facingMode: facing, width, height: Math.round((width * 9) / 16), mirror: true });

  const snap = async () => {
    const p = await cam.capture({ type: "image/jpeg", quality: 0.8, maxWidth: 640 });
    if (p) setShots((s) => [p, ...s].slice(0, 4));
  };
  const download = (p: CameraPhoto) => { const a = document.createElement("a"); a.href = p.dataUrl; a.download = `photo-${p.takenAt}.jpg`; a.click(); };

  return (
    <Demo title="Live camera preview and still capture" hint="Nothing leaves your device: the preview is a local stream and photos are kept in memory only. The camera needs https or localhost and your permission.">
      <div className="row">
        <label className="row" style={{ gap: 6 }}>
          <span>facingMode</span>
          <select className="field" value={facing} disabled={cam.isActive} onChange={(e) => setFacing(e.target.value as typeof facing)} aria-label="Facing mode">
            <option value="user">user (front)</option>
            <option value="environment">environment (back)</option>
          </select>
        </label>
        <label className="row" style={{ gap: 6 }}>
          <span>width</span>
          <select className="field" value={width} disabled={cam.isActive} onChange={(e) => setWidth(Number(e.target.value))} aria-label="Ideal width">
            <option value={640}>640</option><option value={1280}>1280</option><option value={1920}>1920</option>
          </select>
        </label>
      </div>
      <div className="row">
        <button className="btn btn-primary" type="button" onClick={cam.start} disabled={cam.isActive || !cam.isSupported}>start()</button>
        <button className="btn" type="button" onClick={cam.stop} disabled={!cam.isActive}>stop()</button>
        <button className="btn" type="button" onClick={() => cam.flip()} disabled={!cam.isActive}>flip()</button>
        <button className="btn" type="button" onClick={snap} disabled={!cam.isActive}>capture()</button>
      </div>
      <div style={{ position: "relative", maxWidth: 480, aspectRatio: "16 / 9", background: "var(--surf2)", border: "1px solid var(--line2)", borderRadius: "var(--r2)", overflow: "hidden", display: "grid", placeItems: "center" }}>
        <video ref={cam.videoRef} style={{ width: "100%", height: "100%", objectFit: "cover", transform: cam.mirrored ? "scaleX(-1)" : undefined, display: cam.isActive ? "block" : "none" }} aria-label="Camera preview" />
        {!cam.isActive && <span style={{ color: "var(--ink2)" }}>{cam.isSupported ? "Camera is off" : "Camera API not available here"}</span>}
      </div>
      <Stats>
        <Stat label="status" value={cam.status} />
        <Stat label="isSupported" value={String(cam.isSupported)} />
        <Stat label="isActive" value={String(cam.isActive)} />
        <Stat label="devices" value={cam.devices.length} />
        <Stat label="error" value={cam.error ? cam.error.message : "null"} />
      </Stats>
      {cam.devices.length > 1 && (
        <label className="row" style={{ gap: 6 }}>
          <span>switchDevice</span>
          <select className="field" value={cam.deviceId ?? ""} onChange={(e) => cam.switchDevice(e.target.value)} aria-label="Camera device">
            {cam.devices.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>)}
          </select>
        </label>
      )}
      {shots.length > 0 && (
        <div className="row" style={{ alignItems: "flex-start" }}>
          {shots.map((p) => (
            <figure key={p.takenAt} style={{ margin: 0 }}>
              <img src={p.dataUrl} alt={`Captured ${p.width} by ${p.height}`} style={{ width: 150, height: "auto", display: "block", borderRadius: "var(--r1)", border: "1px solid var(--line)" }} />
              <figcaption style={{ fontSize: 11, color: "var(--ink2)" }}>
                {p.width}×{p.height}, {(p.blob.size / 1024).toFixed(0)} KB{" "}
                <button className="btn btn-sm" type="button" onClick={() => download(p)}>Save</button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </Demo>
  );
}

/* ================================================================== content */
export const PRO_B: HookDoc[] = [
  {
    slug: "useResizeObserver", name: "useResizeObserver", pkg: PKG, tier: "pro",
    summary: "Measure an element's width and height as it changes, without window resize listeners.",
    keywords: ["size", "width", "height", "container", "responsive", "observer", "measure", "dimensions"],
    when: [
      "A component should respond to the space it is given, not to the window width (container queries in JS).",
      "You need pixel sizes for a chart, canvas or virtualised list.",
    ],
    minimal: `import { useResizeObserver } from "@usedevhooks/hooks-pro";

const { ref, width, height } = useResizeObserver<HTMLDivElement>();
return <div ref={ref}>{width} × {height}</div>;`,
    signature: `declare function useResizeObserver<T extends Element = HTMLElement>(
  options?: UseResizeObserverOptions,
): UseResizeObserverReturn<T>;

interface UseResizeObserverReturn<T extends Element> {
  ref: React.RefObject<T>;
  width: number;
  height: number;
  entry: ResizeObserverEntry | null;
}`,
    demoTitle: "A resizable box that re-lays itself out", Demo: UseResizeObserverDemo,
    api: [
      {
        title: "Options (UseResizeObserverOptions)",
        rows: [
          { name: "enabled", type: "boolean", default: "true", desc: "Turn observation on or off without unmounting." },
          { name: "box", type: "ResizeObserverBoxOptions", default: '"content-box"', desc: 'Which box model the observer watches for changes: "content-box", "border-box" or "device-pixel-content-box". width and height always come from the entry\'s contentRect; read entry.borderBoxSize for the outer size.' },
        ],
      },
      {
        title: "Returns",
        rows: [
          { name: "ref", type: "RefObject<T>", desc: "Attach to the element to measure." },
          { name: "width", type: "number", desc: "Content width in pixels (contentRect.width). 0 until the first measurement." },
          { name: "height", type: "number", desc: "Content height in pixels (contentRect.height). 0 until the first measurement." },
          { name: "entry", type: "ResizeObserverEntry | null", desc: "The latest entry, or null before the first callback." },
        ],
      },
    ],
    examples: [
      {
        title: "Pick a layout from the container width",
        desc: "Switch the component tree by the space available.",
        code: `const { ref, width } = useResizeObserver<HTMLDivElement>();
const columns = width >= 720 ? 3 : width >= 420 ? 2 : 1;
return <div ref={ref} style={{ display: "grid", gridTemplateColumns: \`repeat(\${columns}, 1fr)\` }}>…</div>;`,
      },
      {
        title: "Size a canvas chart",
        desc: "Redraw when width changes. Use the device pixel ratio for sharp lines.",
        code: `const { ref, width, height } = useResizeObserver<HTMLCanvasElement>();
useEffect(() => { draw(ref.current!, width, height); }, [width, height]);
return <canvas ref={ref} style={{ width: "100%", height: 240 }} />;`,
      },
      {
        title: "Read the outer size",
        desc: "width and height are the content box. Use the entry for the border box (padding and border included).",
        code: `const { ref, entry } = useResizeObserver<HTMLDivElement>({ box: "border-box" });
const outer = entry?.borderBoxSize?.[0];
outer && console.log(outer.inlineSize, outer.blockSize);`,
      },
    ],
    gotchas: [
      "width and height are 0 until the first measurement, so render a sensible default before they are known.",
      "width and height exclude padding and border (they are the content box). A box with 12px padding reports 24px less than its outer width.",
      "Do not set the element's size from its own measured size without a guard, or you can create a resize loop.",
      "On the server, or where ResizeObserver is missing, it reports 0 × 0.",
      "Hidden elements (display: none) measure 0. Observe the element once it is visible.",
    ],
    related: ["useMediaQuery", "useIntersectionObserver"],
  },
  {
    slug: "useHotkeys", name: "useHotkeys", pkg: PKG, tier: "pro",
    summary: "Bind keyboard shortcuts, with modifier combos, a cross-platform mod alias and alternative keys.",
    keywords: ["keyboard", "shortcut", "keybinding", "ctrl", "cmd", "command palette", "keydown", "keys"],
    when: [
      "You want shortcuts such as Ctrl/⌘+K to open a command palette or search.",
      "You want several keys to trigger the same action, such as the arrow keys and W/A/S/D.",
      "Shortcuts must stay quiet while the user types in a form field.",
    ],
    minimal: `import { useHotkeys } from "@usedevhooks/hooks-pro";

useHotkeys("mod+k", () => openCommandPalette());
useHotkeys(["arrowup", "w"], () => moveUp());`,
    signature: `declare function useHotkeys(
  keys: string | string[],
  handler: (event: KeyboardEvent) => void,
  options?: UseHotkeysOptions,
): void;`,
    demoTitle: "Try the shortcuts, then type in the box", Demo: UseHotkeysDemo,
    api: [
      {
        title: "Parameters",
        rows: [
          { name: "keys", type: "string | string[]", required: true, desc: 'One combo or several alternatives, e.g. "ctrl+k", "shift+?", ["arrowup", "w"]. Names are matched case-insensitively against event.key and event.code. Modifiers: ctrl, alt/option, shift, meta/cmd/command/win, and mod (⌘ on macOS, Ctrl elsewhere).' },
          { name: "handler", type: "(event: KeyboardEvent) => void", required: true, desc: "Called when any of the combos match." },
          { name: "options", type: "UseHotkeysOptions", desc: "Optional, see the next table." },
        ],
      },
      {
        title: "Options (UseHotkeysOptions)",
        rows: [
          { name: "enabled", type: "boolean", default: "true", desc: "Turn the binding on or off." },
          { name: "event", type: '"keydown" | "keyup"', default: '"keydown"', desc: "Which keyboard event to listen for." },
          { name: "preventDefault", type: "boolean", default: "true", desc: "Call preventDefault() when a combo matches." },
          { name: "enableOnFormTags", type: "boolean", default: "false", desc: "Also fire while typing in inputs, textareas and contenteditable elements." },
          { name: "target", type: "Window | HTMLElement | null", default: "window", desc: "Element to bind to." },
        ],
      },
      { title: "Returns", rows: [{ name: "(return value)", type: "void", desc: "Nothing. The listener is removed on unmount." }] },
    ],
    examples: [
      {
        title: "Command palette",
        desc: "mod+k works on both Mac and Windows.",
        code: `useHotkeys("mod+k", () => setPaletteOpen(true));
useHotkeys("escape", () => setPaletteOpen(false), { enableOnFormTags: true });`,
      },
      {
        title: "Scoped to a panel",
        desc: "Bind to an element, so shortcuts only work while it has focus.",
        code: `const [el, setEl] = useState<HTMLElement | null>(null);
useHotkeys("delete", removeSelected, { target: el });
return <div ref={setEl} tabIndex={0}>…</div>;`,
      },
      {
        title: "Let the browser keep its default",
        desc: "Turn off preventDefault when you only want to observe.",
        code: `useHotkeys("mod+f", () => track("find_used"), { preventDefault: false });`,
      },
    ],
    gotchas: [
      "By default shortcuts are ignored while the user types in an input. Set enableOnFormTags for keys like Escape that should still work there.",
      "preventDefault is on by default, so a binding such as mod+s suppresses the browser's own action. Turn it off if that is not what you want.",
      "Browser and OS shortcuts (for example Ctrl+T, Ctrl+W, ⌘+Q) cannot be intercepted.",
      "Key names are the browser's: event.key (lower-cased, so \"arrowup\", \"escape\", \"enter\") or event.code (\"keyk\", \"slash\"). A shortcut name such as \"up\" does not match the arrow key; write \"arrowup\".",
      "Modifiers must match exactly. \"k\" does not fire while Ctrl is held, and \"shift+?\" is how you bind the ? character (the key is ?, so \"shift+/\" does not match).",
      "Combos are single chords, not sequences. A string like \"g i\" never matches; track the first key in state if you need a sequence.",
      "Document shortcuts in the UI and do not rely on them alone, for accessibility.",
    ],
    related: ["useEventListener", "useClickOutside"],
  },
  {
    slug: "useCalendar", name: "useCalendar", pkg: PKG, tier: "pro",
    summary: "Headless calendar state: week/month navigation, search, filters, conflict detection, day layout, stats and CSV. Plus date helpers.",
    keywords: ["calendar", "schedule", "agenda", "month", "week", "events", "planner", "filters", "csv", "dateKey", "layoutDay", "date helpers"],
    when: [
      "You are building a scheduler, rota or booking view and want the logic without being locked to markup.",
      "You need overlap-aware day layouts, \"+N more\" month cells, conflict flags and \"up next\".",
      "You want ready-made helpers for date keys, labels and week math.",
    ],
    minimal: `import { useCalendar, dateKey } from "@usedevhooks/hooks-pro";

const cal = useCalendar({ events });   // events: { id, title, startsAt, endsAt }[]
return (
  <>
    <h2>{cal.title}</h2>
    <button onClick={cal.prev}>‹</button><button onClick={cal.next}>›</button>
    {cal.weekDays.map((d) => <Day key={dateKey(d)} events={cal.getDayEvents(dateKey(d))} />)}
  </>
);`,
    signature: `declare function useCalendar<T extends CalendarEventBase>(
  options: UseCalendarOptions<T>,
): UseCalendarReturn<T>;

interface CalendarEventBase {
  id: string | number; title: string;
  startsAt: string; endsAt: string;          // ISO-8601
  location?: string | null; description?: string | null;
}`,
    demoTitle: "A month and week calendar with filters, conflicts and CSV", Demo: UseCalendarDemo,
    api: [
      {
        title: "Options (UseCalendarOptions<T>)",
        note: "The hook is controlled: it never fetches or mutates events. Load them yourself, using onRangeChange to fetch the visible window.",
        rows: [
          { name: "events", type: "ReadonlyArray<T>", required: true, desc: "Events to show." },
          { name: "initialView", type: '"week" | "month"', default: '"week"', desc: "Opening view." },
          { name: "initialDate", type: "Date | string", default: "today", desc: "Date the calendar opens on." },
          { name: "weekStartsOn", type: "0 | 1 | 2 | 3 | 4 | 5 | 6", default: "0", desc: "0 = Sunday … 6 = Saturday." },
          { name: "locale", type: "string", default: "runtime locale", desc: "BCP-47 locale for labels." },
          { name: "filterBy", type: "Record<string, (event: T) => string | string[] | null | undefined>", desc: "Developer-defined multi-select filters. Values within one filter are OR-ed, across filters AND-ed. Define it outside the component." },
          { name: "searchFields", type: "(event: T) => Array<string | null | undefined>", default: "title, location, description", desc: "Text the search box matches." },
          { name: "countsAsBooked", type: "(event: T) => boolean", default: "all count", desc: "Return false for events that should not count as booked time or cause clashes (cancelled…)." },
          { name: "maxChipsPerDay", type: "number", default: "3", desc: 'Chips per month cell before "+N more".' },
          { name: "upNextLimit", type: "number", default: "3", desc: 'How many "up next" events to return.' },
          { name: "onRangeChange", type: "(range: CalendarRange) => void", desc: "Called on mount and whenever the visible window changes." },
          { name: "today", type: "Date", default: "new Date()", desc: "Override \"now\" for tests and demos." },
        ],
      },
      {
        title: "Navigation and view",
        rows: [
          { name: "view / setView", type: '"week" | "month" / (view) => void', desc: "Current view and its setter." },
          { name: "cursor", type: "Date", desc: "The date the calendar is focused on." },
          { name: "next / prev / goToday", type: "() => void", desc: "Move one week or month depending on the view, or jump to today." },
          { name: "goTo", type: "(date: Date | string) => void", desc: "Focus a specific date." },
          { name: "title", type: "string", desc: 'Label such as "29 November – 05 December, 2026" or "November 2026".' },
          { name: "weekNumber", type: "number", desc: "ISO week number of the visible week." },
          { name: "todayKey", type: "string", desc: "YYYY-MM-DD for today." },
          { name: "weekDays", type: "Date[]", desc: "Seven days of the visible week." },
          { name: "monthDays", type: "Date[]", desc: "42 days (6 rows) of the visible month grid." },
          { name: "weekdayLabels", type: "string[]", desc: "Short weekday names starting from weekStartsOn." },
          { name: "range", type: "CalendarRange", desc: "The visible window { from, to (exclusive), view }." },
          { name: "miniCursor / miniDays / miniTitle", type: "Date / Date[] / string", desc: "State for a mini-month navigator." },
          { name: "nextMiniMonth / prevMiniMonth", type: "() => void", desc: "Move the mini month." },
        ],
      },
      {
        title: "Search, filters and events",
        rows: [
          { name: "search / setSearch", type: "string / (value) => void", desc: "Search text and its setter." },
          { name: "filters", type: "Record<string, string[]>", desc: "Selected values per filter key." },
          { name: "filterOptions", type: "Record<string, string[]>", desc: "Every value seen per key, sorted, for rendering the options." },
          { name: "setFilter / toggleFilterValue / clearFilter / clearFilters", type: "functions", desc: "Change the selected filter values." },
          { name: "hasActiveFilters", type: "boolean", desc: "true when any filter has a selection." },
          { name: "filtered", type: "T[]", desc: "Events after search and filters." },
          { name: "byDay / getDayEvents(key)", type: "Map<string, T[]> / (key) => T[]", desc: "Filtered events bucketed by YYYY-MM-DD, once per day they cover." },
          { name: "getDayLayout(key)", type: "(key) => PlacedEvent<T>[]", desc: "Lane layout in minutes for one day of the week view." },
          { name: "getMonthCell(key)", type: "(key) => { events: T[]; overflow: number }", desc: 'Events that fit in the month cell, and the "+N more" count.' },
          { name: "upNext", type: "T[]", desc: "What is still ahead of you today." },
          { name: "visibleEvents", type: "T[]", desc: "Filtered events starting inside the visible window." },
          { name: "stats", type: "{ count; bookedMinutes; conflicts }", desc: "Totals for the visible window." },
          { name: "conflictIds", type: "Set<T[\"id\"]>", desc: "Ids of filtered events that overlap another." },
          { name: "toCsv", type: "() => string", desc: "CSV of the filtered events, oldest first." },
        ],
      },
      {
        title: "Selection, drafts and panels",
        rows: [
          { name: "selected / select", type: "T | null / (event: T | null) => void", desc: "Selected event." },
          { name: "draft / startDraft / cancelDraft", type: "CalendarDraft | null / (date, time?) => void / () => void", desc: "State for a create-event form, pre-filled from a clicked slot." },
          { name: "dayDetail / openDay / closeDay", type: "string | null / (key) => void / () => void", desc: 'The day key whose "+N more" was opened.' },
          { name: "panelOpen / closePanel", type: "boolean / () => void", desc: "Whether a side panel (selected, draft or day detail) is open." },
        ],
      },
      {
        title: "Date helpers (named exports)",
        note: "Also exported: MINUTES_PER_DAY (1440).",
        rows: [
          { name: "startOfMonth(d)", type: "Date", desc: "First day of the month at 00:00 (local)." },
          { name: "startOfWeek(d, weekStartsOn?)", type: "Date", desc: "00:00 of the first day of the week." },
          { name: "addDays(d, n)", type: "Date", desc: "Add days." },
          { name: "addMonths(d, n)", type: "Date", desc: "The 1st of the month n months away." },
          { name: "shiftMonth(d, n)", type: "Date", desc: "Move n months, keeping the day of month where possible." },
          { name: "dateKey(d) / parseDateKey(key)", type: "string / Date", desc: "Local YYYY-MM-DD key, and its inverse." },
          { name: "timeLabel(iso, locale?)", type: "string", desc: "Time of day label." },
          { name: "whenLabel(startsAt, endsAt, locale?)", type: "string", desc: 'e.g. "Monday, 30 November · 4:00 PM - 5:00 PM".' },
          { name: "hourLabel(h, locale?)", type: "string", desc: "Label for an hour row." },
          { name: "weekTitle(weekStart, locale?) / monthTitle(d, locale?)", type: "string", desc: "Titles for a week and a month." },
          { name: "weekdayLabels(weekStartsOn?, locale?)", type: "string[]", desc: "Short weekday names." },
          { name: "minutesWithinDay(iso, dayKey)", type: "number", desc: "Where an instant sits inside one day, in minutes." },
          { name: "daysCovered(startsAt, endsAt)", type: "string[]", desc: "Every day key an event touches (capped at 366)." },
          { name: "isoWeekNo(d)", type: "number", desc: "ISO-8601 week number." },
          { name: "durationLabel(totalMinutes)", type: "string", desc: '405 becomes "6h 45m".' },
          { name: "layoutDay(dayEvents, dayKey, minMinutes?)", type: "PlacedEvent<T>[]", desc: "Greedy lane layout for one day." },
          { name: "findConflicts(events)", type: "Set<id>", desc: "Ids of every event that overlaps another." },
        ],
      },
    ],
    examples: [
      {
        title: "Week view with overlapping events",
        desc: "Position blocks by minutes. lane and lanes give the width and left offset.",
        code: `const PX_PER_MIN = 0.8;
cal.weekDays.map((day) =>
  cal.getDayLayout(dateKey(day)).map(({ event, start, end, lane, lanes }) => (
    <div key={event.id} style={{
      position: "absolute", top: start * PX_PER_MIN, height: (end - start) * PX_PER_MIN,
      left: \`\${(lane / lanes) * 100}%\`, width: \`\${100 / lanes}%\`,
    }}>{event.title}</div>
  )));`,
      },
      {
        title: "Fetch only the visible range",
        desc: "onRangeChange runs on mount and on every navigation.",
        code: `const cal = useCalendar({
  events,
  onRangeChange: ({ from, to }) => loadEvents(from.toISOString(), to.toISOString()),
});`,
      },
      {
        title: "Ignore cancelled events when counting",
        desc: "Cancelled events stay visible but do not count as booked time or clashes.",
        code: `const cal = useCalendar({
  events,
  filterBy: { status: (e) => e.status, owner: (e) => e.owner },
  countsAsBooked: (e) => e.status !== "CANCELLED",
});
cal.stats.bookedMinutes; // e.g. 405 -> durationLabel() gives "6h 45m"`,
      },
    ],
    gotchas: [
      "Timestamps are ISO-8601 strings and are shown in the viewer's local time zone. Store UTC on the server and convert on display.",
      "A multi-day event appears on every day it covers. An event ending exactly at midnight belongs to the day before.",
      "Define filterBy and searchFields outside the component, or memoize them. New function objects on every render recompute the filters.",
      "weekStartsOn defaults to Sunday. Many Indian calendars start the week on Monday: pass 1.",
      "The hook holds view state only. Creating, editing and deleting events is yours: handle cal.draft and cal.selected and update the events you pass in.",
      "For a ready-made calendar UI, see CalendarPro in @usedevhooks/ui-pro.",
    ],
    related: ["useEventReminders", "useResizeObserver"],
  },
  {
    slug: "useEventReminders", name: "useEventReminders", pkg: PKG, tier: "pro",
    summary: "Fire a callback shortly before and when events start, once per event and lead time.",
    keywords: ["reminder", "notification", "alert", "toast", "meeting", "schedule", "calendar", "lead time", "timer"],
    when: [
      "You want in-app alerts for meetings, appointments or deliveries that are about to start.",
      "You want an \"in 10 minutes\" warning as well as an \"it is starting\" alert.",
    ],
    minimal: `import { useEventReminders } from "@usedevhooks/hooks-pro";

useEventReminders({
  events,
  leadMinutes: [10, 0],
  onReminder: ({ event, type, minutesUntil }) =>
    toast(type === "start" ? \`Starting: \${event.title}\` : \`\${event.title} in \${minutesUntil} min\`),
});`,
    signature: `declare function useEventReminders<T extends CalendarEventBase>(
  options: UseEventRemindersOptions<T>,
): { reset: () => void };

interface EventReminder<T> {
  event: T;
  type: "start" | "upcoming";
  leadMinutes: number;
  minutesUntil: number;
}`,
    demoTitle: "Step a virtual clock and watch reminders fire", Demo: UseEventRemindersDemo,
    api: [
      {
        title: "Options (UseEventRemindersOptions<T>)",
        rows: [
          { name: "events", type: "ReadonlyArray<T>", required: true, desc: "All events to watch, not only the ones the calendar view is filtered to." },
          { name: "onReminder", type: "(reminder: EventReminder<T>) => void", required: true, desc: "Called once per event and lead time." },
          { name: "leadMinutes", type: "number | number[]", default: "[0]", desc: "Minutes before start to remind. 0 means at start. [10, 0] reminds 10 minutes before and at start." },
          { name: "shouldNotify", type: "(event: T) => boolean", default: "all events", desc: "Return false to skip an event, such as a cancelled one." },
          { name: "graceMinutes", type: "number", default: "2", desc: "How long after the start a missed start reminder may still fire (covers background-tab throttling)." },
          { name: "intervalMs", type: "number", default: "15000", desc: "How often to check, in milliseconds." },
          { name: "enabled", type: "boolean", default: "true", desc: "Turn reminders on or off." },
          { name: "now", type: "() => Date", default: "() => new Date()", desc: "Override the clock for tests and demos." },
        ],
      },
      {
        title: "Reminder payload (EventReminder<T>)",
        rows: [
          { name: "event", type: "T", desc: "The event the reminder is for." },
          { name: "type", type: '"start" | "upcoming"', desc: '"start" when it is starting now; "upcoming" for a lead-time reminder.' },
          { name: "leadMinutes", type: "number", desc: "The lead time that triggered it. 0 for start." },
          { name: "minutesUntil", type: "number", desc: "Whole minutes until the start. 0 for start." },
        ],
      },
      { title: "Returns", rows: [{ name: "reset", type: "() => void", desc: "Forget which reminders already fired, so they can fire again." }] },
    ],
    examples: [
      {
        title: "Toast alerts 5 minutes before and at start",
        desc: "Use the type to choose the message.",
        code: `useEventReminders({
  events,
  leadMinutes: [5, 0],
  shouldNotify: (e) => e.status !== "CANCELLED",
  onReminder: ({ event, type, minutesUntil }) =>
    type === "start"
      ? toast.success(\`Starting now: \${event.title}\`)
      : toast.info(\`\${event.title} starts in \${minutesUntil} min\`),
});`,
      },
      {
        title: "Browser notifications",
        desc: "Ask for permission once, then notify from the callback.",
        code: `onReminder: ({ event }) => {
  if (Notification.permission === "granted") new Notification(event.title, { body: whenLabel(event.startsAt, event.endsAt) });
}`,
      },
      {
        title: "Re-arm after a reset",
        desc: "Call reset when the user changes the day or re-opens the schedule.",
        code: `const { reset } = useEventReminders({ events, onReminder });
useEffect(reset, [selectedDay]);`,
      },
    ],
    gotchas: [
      "Reminders only fire while the page is open. This is not a push-notification service; use a server for alerts when the app is closed.",
      "Background tabs throttle timers. graceMinutes lets a start reminder still fire shortly after it was due.",
      "Events that began more than graceMinutes ago are ignored, so opening the app mid-meeting does not trigger a burst of alerts.",
      "Changing an event's startsAt re-arms its reminders.",
      "Keep onReminder cheap and stable; do not do heavy work inside it.",
    ],
    related: ["useCalendar", "useAudioPlayer"],
  },
  {
    slug: "useCamera", name: "useCamera", pkg: PKG, tier: "pro",
    summary: "Camera permission, live stream, front/back switching and still-photo capture, with optional GPS tagging.",
    keywords: ["camera", "photo", "webcam", "capture", "selfie", "getUserMedia", "video", "scan", "geolocation", "gps", "kyc"],
    when: [
      "You need a selfie or document-photo step (KYC, proof of delivery, site inspection).",
      "You want clean start and stop handling so the camera light never stays on by accident.",
      "You want photos tagged with latitude, longitude and a place name.",
    ],
    minimal: `import { useCamera } from "@usedevhooks/hooks-pro";

const cam = useCamera();
return (
  <>
    <video ref={cam.videoRef} />
    <button onClick={cam.start}>Start</button>
    <button onClick={async () => save(await cam.capture())}>Snap</button>
  </>
);`,
    signature: `declare function useCamera(options?: UseCameraOptions): UseCameraReturn;

type CameraStatus = "idle" | "requesting" | "active" | "denied" | "unsupported" | "error";
type CameraFacing = "user" | "environment";

interface CameraPhoto {
  blob: Blob; dataUrl: string; width: number; height: number; type: string; takenAt: number;
  latitude?: number; longitude?: number; accuracy?: number;
  location?: CameraLocation; geoError?: string;
}`,
    demoTitle: "Start the camera, flip it and take photos", Demo: UseCameraDemo,
    api: [
      {
        title: "Options (UseCameraOptions)",
        rows: [
          { name: "facingMode", type: '"user" | "environment"', default: '"user"', desc: "Which camera to prefer (front or back)." },
          { name: "deviceId", type: "string", desc: "Open a specific camera from devices. Overrides facingMode." },
          { name: "audio", type: "boolean", default: "false", desc: "Also request the microphone." },
          { name: "width", type: "number", default: "1280", desc: "Ideal capture width in pixels." },
          { name: "height", type: "number", default: "720", desc: "Ideal capture height in pixels." },
          { name: "autoStart", type: "boolean", default: "false", desc: "Start on mount (asks for permission straight away)." },
          { name: "mirror", type: "boolean", default: "true", desc: "Mirror the front-camera preview like a selfie view." },
          { name: "onError", type: "(error: Error) => void", desc: "Called when opening the camera fails." },
          { name: "latLong", type: "boolean", default: "false", desc: "Attach latitude, longitude and accuracy to each photo. Asks for location permission." },
          { name: "location", type: "boolean", default: "false", desc: "Attach a place name. By default this looks it up through OpenStreetMap Nominatim, which means the coordinates are sent to that service." },
          { name: "reverseGeocode", type: "ReverseGeocoder", desc: "Your own coordinates-to-place lookup that replaces the OpenStreetMap default." },
          { name: "geoTimeout", type: "number", default: "8000", desc: "Give up waiting for a position or place after this many ms." },
          { name: "geoHighAccuracy", type: "boolean", default: "true", desc: "Use GPS-level accuracy where available (slower, more battery)." },
        ],
      },
      {
        title: "Returns",
        rows: [
          { name: "videoRef", type: "(el: HTMLVideoElement | null) => void", desc: "Pass to <video ref>. Works even if the element mounts later. muted and playsInline are set for you." },
          { name: "status", type: "CameraStatus", desc: "idle, requesting, active, denied, unsupported or error." },
          { name: "error", type: "Error | null", desc: "The last error." },
          { name: "isSupported", type: "boolean", desc: "false without a camera API or a secure context (https or localhost)." },
          { name: "isActive", type: "boolean", desc: "true while the stream is live." },
          { name: "stream", type: "MediaStream | null", desc: "The live stream." },
          { name: "facingMode / deviceId", type: "CameraFacing / string | null", desc: "Preferred or current facing mode, and the id of the camera in use." },
          { name: "devices", type: "CameraDevice[]", desc: "Cameras on the device. Labels appear once permission is granted." },
          { name: "mirrored", type: "boolean", desc: "Whether to flip the preview with CSS scaleX(-1)." },
          { name: "start / stop", type: "() => Promise<void> / () => void", desc: "Ask for permission and start; stop and release the camera." },
          { name: "flip", type: "() => Promise<void>", desc: "Switch between the front and back camera." },
          { name: "switchDevice", type: "(deviceId: string) => Promise<void>", desc: "Switch to a specific camera." },
          { name: "capture", type: "(options?: CameraCaptureOptions) => Promise<CameraPhoto | null>", desc: "Take a still. Resolves null if the camera is not ready. With latLong or location it also waits for the position." },
        ],
      },
      {
        title: "capture options (CameraCaptureOptions)",
        rows: [
          { name: "type", type: '"image/jpeg" | "image/png" | "image/webp"', default: '"image/jpeg"', desc: "Output format." },
          { name: "quality", type: "number", default: "0.92", desc: "0 to 1, for jpeg and webp." },
          { name: "mirror", type: "boolean", default: "matches the preview", desc: "Flip the photo horizontally." },
          { name: "maxWidth", type: "number", desc: "Downscale to at most this width, keeping the aspect ratio." },
        ],
      },
    ],
    examples: [
      {
        title: "Delivery proof with location",
        desc: "Use the back camera and attach coordinates. Provide your own reverse geocoder to keep coordinates on your servers.",
        code: `const cam = useCamera({
  facingMode: "environment",
  latLong: true,
  location: true,
  reverseGeocode: async (lat, lng, signal) => {
    const r = await fetch(\`/api/geocode?lat=\${lat}&lng=\${lng}\`, { signal });
    return r.ok ? ((await r.json()) as CameraLocation) : null;
  },
});
const photo = await cam.capture({ maxWidth: 1280, quality: 0.8 });
await upload(photo!.blob, { lat: photo!.latitude, lng: photo!.longitude });`,
      },
      {
        title: "Selfie with start on mount",
        desc: "Mirror the preview and the saved photo together.",
        code: `const cam = useCamera({ autoStart: true });
<video ref={cam.videoRef} style={{ transform: cam.mirrored ? "scaleX(-1)" : undefined }} />`,
      },
      {
        title: "Handle denied permission",
        desc: "Branch on status to show helpful guidance.",
        code: `if (cam.status === "denied") return <p>Allow camera access in your browser's site settings, then reload.</p>;
if (!cam.isSupported) return <p>This page needs https and a camera.</p>;`,
      },
    ],
    gotchas: [
      "The camera needs a secure context (https or localhost) and the user's permission. Call start from a click, or use autoStart when the page is dedicated to the camera.",
      "Always call stop (or unmount) when you finish. The hook also releases the stream on unmount so the camera light does not stay on.",
      "Setting location: true sends the photo's coordinates to OpenStreetMap Nominatim unless you pass your own reverseGeocode. Tell users, and consider your privacy rules.",
      "Photos are in memory (Blob and data URL). Upload or save them, and revoke any object URLs you create.",
      "Device labels are blank until permission is granted, so list cameras after start.",
      "iOS Safari requires playsInline and muted on the video. The hook sets them for you.",
    ],
    related: ["useAudioPlayer", "useClip"],
  },
];
