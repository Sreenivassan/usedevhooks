import { useMemo, useState } from "react";
import { AreaChart, CalendarPro, FunnelChart, GaugeChart, HeatmapChart, FormCreator, KanbanBoard, RadarChart, StackedBarChart, moveKanbanCard, type CalendarProEvent, type FormCreatorField, type FormCreatorValues, type KanbanCard, type KanbanMove } from "@usedevhooks/ui-pro";
import { useToast } from "@usedevhooks/ui";
import type { HookDoc } from "../types";
import { Demo, Log, Stat, Stats, fmtRs, useLog } from "../demos/kit";
import { KANBAN_COLUMNS, makeCards, makeMeetings } from "../demos/data";

const PKG = "@usedevhooks/ui-pro";
const IMPORT = `import "@usedevhooks/ui/styles";\nimport "@usedevhooks/ui-pro/styles"; // once, in main.tsx`;
const lakh = (n: number) => (n >= 10000000 ? `Rs ${(n / 10000000).toFixed(2)} Cr` : n >= 100000 ? `Rs ${(n / 100000).toFixed(1)} L` : fmtRs(n));
const chartNote = "Shared with the free charts: `title`, `description`, `valueFormat`, `ariaLabel`, `className`. Theme with `--hkc-1` to `--hkc-8`. `@usedevhooks/ui` and its styles must be installed too.";

/* -------------------------------------------------------------- CalendarPro */
function CalendarProDemo() {
  const [events, setEvents] = useState<CalendarProEvent[]>(makeMeetings);
  const { addToast } = useToast();
  const { lines, push } = useLog(6);
  return (
    <Demo title="Week planner and month grid on your own events" hint="Press W or M to switch view, T for today, arrow keys to move. Click an empty slot to create, click an event to open it.">
      <div className="scroll-x" role="region" aria-label="Calendar" tabIndex={0}>
      <CalendarPro
        events={events} title="Dispatch calendar" description="Meetings, customer visits and training"
        onCreate={(d) => { setEvents((cur) => [...cur, { id: Date.now(), ...d, organiser: "Meena Kumar", attendees: [], mine: true }]); push(`created "${d.title}"`); }}
        onStatusChange={(e, status) => { setEvents((cur) => cur.map((x) => (x.id === e.id ? { ...x, status } : x))); push(`${e.title}: ${status}`); }}
        onDelete={(e) => { setEvents((cur) => cur.filter((x) => x.id !== e.id)); push(`deleted "${e.title}"`); }}
        onReminder={({ event, type }) => addToast({ type: "info", message: type === "start" ? `Starting: ${event.title}` : `Soon: ${event.title}` })}
      />
      </div>
      <Stats><Stat label="events" value={events.length} /></Stats>
      <Log lines={lines} />
    </Demo>
  );
}

/* -------------------------------------------------------------- KanbanBoard */
function KanbanDemo() {
  const [cards, setCards] = useState<KanbanCard[]>(makeCards);
  const { lines, push } = useLog(6);
  const { addToast } = useToast();
  const move = (m: KanbanMove) => {
    setCards((c) => moveKanbanCard(c, m));
    push(`${m.cardId}: ${m.fromColumnId} -> ${m.toColumnId} at ${m.index}`);
  };
  return (
    <Demo title="Drag, add, edit, star and remind" hint="Use the pencil on a card to edit it and the star to mark it. Set a reminder a minute ahead and wait to see onReminderDue fire. Mouse drag does not work on touch screens; use the keyboard flow there.">
      <KanbanBoard
        columns={KANBAN_COLUMNS} cards={cards} onCardMove={move}
        onCardAdd={(draft) => { setCards((c) => [...c, { ...draft, id: `n${Date.now()}` }]); push(`added "${draft.title}"`); }}
        onCardUpdate={(card) => { setCards((c) => c.map((x) => (x.id === card.id ? card : x))); push(`updated "${card.title}"${card.starred ? " (starred)" : ""}`); }}
        onCardDelete={(card) => { setCards((c) => c.filter((x) => x.id !== card.id)); push(`deleted ${card.id}`); }}
        onReminderDue={(card) => { addToast({ type: "info", message: `Reminder: ${card.title}` }); push(`reminder due: ${card.title}`); setCards((c) => c.map((x) => (x.id === card.id ? { ...x, reminder: undefined } : x))); }}
        onCardClick={(card) => push(`opened ${card.id}`)}
      />
      <Stats>{KANBAN_COLUMNS.map((c) => <Stat key={c.id} label={c.title} value={cards.filter((x) => x.columnId === c.id).length} />)}<Stat label="starred" value={cards.filter((x) => x.starred).length} /></Stats>
      <Log lines={lines} />
    </Demo>
  );
}

/* ------------------------------------------------------------- FormCreator */
const PICKUP_FIELDS: FormCreatorField[] = [
  { type: "text", name: "customer", label: "Customer name", placeholder: "Meenakshi Traders", required: true },
  { type: "email", name: "email", label: "Contact email", required: true, helperText: "The tracking link is sent here" },
  { type: "tel", name: "phone", label: "Phone", placeholder: "98765 43210" },
  { type: "number", name: "declared", label: "Declared value (Rs)", placeholder: "125000" },
  { type: "select", name: "courier", label: "Courier", options: ["SwiftEx", "RoadRun", "AeroPost"], required: true },
  { type: "radio", name: "service", label: "Service", options: ["Standard", "Express"], defaultValue: "Standard" },
  { type: "date", name: "pickup", label: "Pickup date", required: true },
  { type: "daterange", name: "window", label: "Delivery window", fromLabel: "Earliest", toLabel: "Latest" },
  { type: "file", name: "photos", label: "Parcel photos", accept: "image/*", multiple: true, fullWidth: true },
  { type: "textarea", name: "notes", label: "Handling notes", placeholder: "Fragile, keep upright", fullWidth: true },
  { type: "checkbox", name: "insured", label: "Insure this parcel", defaultValue: true },
  { type: "reset", name: "reset", label: "Reset" },
];
function FormCreatorDemo() {
  const [cols, setCols] = useState<1 | 2 | 3>(2);
  const [out, setOut] = useState("");
  const { lines, push } = useLog(4);
  const onSubmit = (v: FormCreatorValues) => {
    setOut(JSON.stringify(v, (_k, x) => (x instanceof File ? `${x.name} (${x.size} bytes)` : x), 2));
    push(`submitted ${Object.keys(v).length} values`);
  };
  return (
    <Demo title="A pickup request with every common field type" hint="Press Submit with the form empty to see the checks. Change the columns to see the layout; below about 520 px of width it always stacks.">
      <label className="row" style={{ gap: 8 }}>
        <span>columns</span>
        <select value={cols} onChange={(e) => setCols(Number(e.target.value) as 1 | 2 | 3)} aria-label="Columns">
          <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option>
        </select>
      </label>
      <FormCreator title="Book a pickup" subtext="Fill out the form below and we will confirm the slot." submitLabel="Book pickup" columns={cols} fields={PICKUP_FIELDS}
        onSubmit={onSubmit} onReset={() => { setOut(""); push("reset"); }} />
      {out && <pre aria-label="Submitted values" tabIndex={0} style={{ margin: 0, padding: 12, maxHeight: 260, overflow: "auto", border: "1px solid var(--line)", borderRadius: "var(--r2)", background: "var(--surf2)", color: "var(--ink)", font: "500 12px/18px var(--mono)" }}>{out}</pre>}
      <Log lines={lines} />
    </Demo>
  );
}

/* ------------------------------------------------------------------ Charts */
const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function AreaDemo() {
  const [stacked, setStacked] = useState(false);
  return (
    <Demo title="Overlapping or stacked areas">
      <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={stacked} onChange={(e) => setStacked(e.target.checked)} /><span>stacked</span></label>
      <AreaChart title="Dispatched value" categories={MONTHS} stacked={stacked} valueFormat={lakh} height={250}
        series={[{ name: "Chennai hub", data: [3200000, 3900000, 3600000, 4800000, 5600000, 5300000] }, { name: "Madurai hub", data: [2100000, 2500000, 2400000, 3100000, 3500000, 3300000] }]} />
    </Demo>
  );
}
function StackedDemo() {
  const [normalize, setNormalize] = useState(false);
  const { lines, push } = useLog(3);
  return (
    <Demo title="Stacked bars, absolute or 100 %">
      <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} /><span>normalize to 100 %</span></label>
      <StackedBarChart title="Revenue by channel" categories={["Q1", "Q2", "Q3", "Q4"]} normalize={normalize} valueFormat={normalize ? (n) => `${Math.round(n)}%` : lakh} height={250}
        series={[{ name: "Dealer", data: [12400000, 15200000, 14100000, 18800000] }, { name: "Web", data: [3100000, 4200000, 4600000, 6100000] }, { name: "Store", data: [2200000, 2500000, 2900000, 3400000] }]}
        onSegmentClick={(s) => push(`${s.series} ${s.category}: ${fmtRs(s.value)}`)} />
      <Log lines={lines} />
    </Demo>
  );
}
function RadarDemo() {
  return (
    <Demo title="Courier scorecard across five axes (scores out of 10)">
      <RadarChart title="Courier comparison" axes={["Speed", "Cost", "Damage rate", "Tracking", "Support"]} max={10}
        series={[{ name: "SwiftEx", data: [8, 6, 7, 9, 7] }, { name: "RoadRun", data: [6, 8, 6, 7, 8] }]} />
    </Demo>
  );
}
function GaugeDemo() {
  const [v, setV] = useState(72);
  return (
    <Demo title="On-time delivery rate with colour zones">
      <label style={{ display: "grid", gap: 4, maxWidth: 320 }}>
        <span>On-time % ({v})</span>
        <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} />
      </label>
      <GaugeChart value={v} label="On-time delivery" display={`${v}%`} zones={[{ upTo: 40, color: "#ef4444" }, { upTo: 70, color: "#f59e0b" }, { upTo: 100, color: "#10b981" }]} />
    </Demo>
  );
}
const HOURS = ["9am", "10am", "11am", "12pm", "1pm", "2pm", "3pm", "4pm"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const HEAT = [[3, 8, 14, 9, 4, 7, 12, 6], [5, 9, 16, 11, 3, 8, 13, 7], [4, 7, 12, 10, 2, 6, 11, 5], [6, 10, 18, 12, 4, 9, 15, 8], [null, 6, 9, 7, 2, 5, 8, 3]];
function HeatDemo() {
  const { lines, push } = useLog(3);
  return (
    <Demo title="Pickup requests by weekday and hour">
      <HeatmapChart title="Pickups" rows={DAYS} columns={HOURS} values={HEAT} showValues onCellClick={(c) => push(`${c.row} ${c.column}: ${c.value} pickups`)} />
      <Log lines={lines} />
    </Demo>
  );
}
function FunnelDemo() {
  const data = useMemo(() => [{ label: "Enquiries", value: 12400 }, { label: "Quotes sent", value: 6800 }, { label: "Orders placed", value: 2900 }, { label: "Delivered", value: 2650 }], []);
  const [pick, setPick] = useState("none");
  return (
    <Demo title="Enquiry to delivery drop-off">
      <FunnelChart title="Sales funnel" data={data} onStageClick={(s) => setPick(`${s.label} (${s.value})`)} />
      <Stats><Stat label="last clicked stage" value={pick} /></Stats>
    </Demo>
  );
}

export const UI_PRO: HookDoc[] = [
  {
    kind: "component", category: "Dates", importNote: IMPORT, slug: "CalendarPro", name: "CalendarPro", pkg: PKG, tier: "pro",
    summary: "A full calendar: week planner, month grid, up-next list, filters, quick-create panel, reminders and CSV export, on your events.",
    keywords: ["calendar", "week", "month", "planner", "meetings", "schedule", "events", "reminders", "agenda"],
    when: ["A team planner with overlap detection, multi-day events and filters.", "You own the data: the calendar only reports creates, status changes and deletes."],
    minimal: `import { CalendarPro } from "@usedevhooks/ui-pro";\n\n<CalendarPro events={events} onCreate={(draft) => save(draft)} onDelete={(e) => remove(e.id)} />`,
    signature: `interface CalendarProEvent extends CalendarEventBase {\n  status: "TENTATIVE" | "CONFIRMED" | "CANCELLED" | "RESCHEDULED";\n  category: string; organiser: string; attendees: string[]; mine: boolean;\n}\ndeclare function CalendarPro<T extends CalendarProEvent>(props: CalendarProProps<T>): JSX.Element;`,
    Demo: CalendarProDemo, demoTitle: "Eight sample meetings placed around today",
    api: [
      { title: "Props", rows: [
        { name: "events", type: "CalendarProEvent[]", desc: "Events to show. You load and save them.", required: true },
        { name: "title", type: "ReactNode", default: "\"Calendar\"", desc: "Heading. `null` hides the header and its buttons." },
        { name: "description", type: "ReactNode", desc: "Line under the heading." },
        { name: "categories", type: "string[]", default: "Meeting, Engagement, Review, Training", desc: "Options in the create form." },
        { name: "accentCategories", type: "string[]", default: "[\"Engagement\"]", desc: "Categories drawn in the accent colour." },
        { name: "onCreate", type: "(draft) => void", desc: "Enables creating. Draft: `title`, `startsAt`, `endsAt`, `category`, `status`, `location`." },
        { name: "onStatusChange", type: "(event, status) => void", desc: "Shows status buttons on events you organise." },
        { name: "onDelete", type: "(event) => void", desc: "Shows a Delete link on events you organise." },
        { name: "onRangeChange", type: "({ from, to, view }) => void", desc: "Called on mount and when the visible window changes." },
        { name: "reminders", type: "false | { leadMinutes?, graceMinutes? }", default: "{ leadMinutes: [5, 0] }", desc: "When to remind. `false` turns it off." },
        { name: "onReminder", type: "(reminder) => void", desc: "Called when an event is about to start or starts." },
        { name: "hotkeys", type: "boolean", default: "true", desc: "Arrow keys, T, W, M and Esc." },
        { name: "weekStartsOn", type: "0-6", default: "0", desc: "0 is Sunday." },
        { name: "locale", type: "string", desc: "BCP-47 locale." },
        { name: "exportFileName", type: "string", default: "\"events\"", desc: "CSV name." },
        { name: "className", type: "string", desc: "Extra class." },
      ] },
      { title: "CalendarProEvent", rows: [
        { name: "id", type: "string | number", desc: "Unique id.", required: true },
        { name: "title", type: "string", desc: "Event title.", required: true },
        { name: "startsAt / endsAt", type: "string", desc: "ISO date-times.", required: true },
        { name: "status", type: "TENTATIVE | CONFIRMED | CANCELLED | RESCHEDULED", desc: "Drives the colour. Cancelled events do not count as booked.", required: true },
        { name: "category / organiser", type: "string", desc: "Filter group and owner.", required: true },
        { name: "attendees", type: "string[]", desc: "Used by the person filter.", required: true },
        { name: "mine", type: "boolean", desc: "`true` means you can edit it.", required: true },
        { name: "location / description", type: "string | null", desc: "Optional, searchable." },
      ] },
    ],
    examples: [{ title: "Fetch the visible window", desc: "Load only what is on screen.", code: `<CalendarPro events={events} onRangeChange={({ from, to }) => load(from, to).then(setEvents)} />` }],
    gotchas: ["It is controlled: nothing is created or deleted unless your handler does it. A missing handler hides its button.", "Shortcuts are global to the window. With two calendars on a page, pass `hotkeys={false}` to one.", "Cancelled events never remind and never clash.", "The peek card and side panel use `position: fixed`, so they render outside the layout container."],
    related: ["Calendar", "KanbanBoard", "useCalendar", "useEventReminders"],
  },
  {
    kind: "component", category: "Boards", importNote: IMPORT, slug: "KanbanBoard", name: "KanbanBoard", pkg: PKG, tier: "pro",
    summary: "A Kanban board with WIP limits, drag and drop, keyboard moves, an add and edit form, stars, reminders, search and filters.",
    keywords: ["kanban", "board", "cards", "drag", "drop", "columns", "pipeline", "moveKanbanCard", "wip", "reminder", "starred", "edit"],
    when: ["A pipeline where cards move between stages (orders, tickets, leads).", "You want an add and edit form, stars and reminders without building them.", "You need keyboard and screen-reader support, not only mouse drag."],
    minimal: `import { KanbanBoard, moveKanbanCard } from "@usedevhooks/ui-pro";\n\n<KanbanBoard columns={columns} cards={cards} onCardMove={(m) => setCards((c) => moveKanbanCard(c, m))} />`,
    signature: `interface KanbanCard {\n  id: string; columnId: string; title: string; description?: string;\n  labels?: KanbanLabel[]; assignee?: string; priority?: KanbanPriority;\n  dueDate?: string;   // YYYY-MM-DD\n  reminder?: string;  // YYYY-MM-DDTHH:mm, local time\n  starred?: boolean;\n}\ninterface KanbanMove { cardId: string; fromColumnId: string; toColumnId: string; index: number }\ndeclare function moveKanbanCard(cards: KanbanCard[], move: KanbanMove): KanbanCard[];\ndeclare function KanbanBoard(props: KanbanBoardProps): JSX.Element;`,
    Demo: KanbanDemo, demoTitle: "A dispatch pipeline with nine cards",
    api: [
      { title: "KanbanBoard props", rows: [
        { name: "columns", type: "KanbanColumn[]", desc: "`{ id, title, color?, limit? }`. `limit` is a WIP limit.", required: true },
        { name: "cards", type: "KanbanCard[]", desc: "All cards, in the order they show inside each column.", required: true },
        { name: "onCardMove", type: "(move: KanbanMove) => void", desc: "Drop or keyboard move. Without it cards are not draggable." },
        { name: "onCardAdd", type: "(draft: KanbanDraft) => void", desc: "Shows \"+ Add card\" in every column and in the toolbar. Opens the card form." },
        { name: "onCardUpdate", type: "(card: KanbanCard) => void", desc: "Shows a star toggle and an edit button on each card. Gets the whole updated card; replace the one with the same `id`." },
        { name: "onCardDelete", type: "(card: KanbanCard) => void", desc: "Shows a delete button on every card." },
        { name: "onCardClick", type: "(card: KanbanCard) => void", desc: "Click, or Enter on a focused card." },
        { name: "onReminderDue", type: "(card: KanbanCard) => void", desc: "Called once per card when its `reminder` time is reached, including reminders already past on mount, while the board is mounted." },
        { name: "strictLimits", type: "boolean", default: "false", desc: "Reject moves into a full column." },
        { name: "showToolbar", type: "boolean", default: "true", desc: "Search, priority, assignee and Starred filters, plus the toolbar \"Add card\" button." },
        { name: "defaultColumnId", type: "string", default: "first column", desc: "Column the toolbar's \"Add card\" button creates in." },
        { name: "emptyText", type: "ReactNode", default: "\"No cards\"", desc: "Text in an empty column." },
        { name: "now / locale / maxHeight / ariaLabel / className", type: "misc", desc: "\"Today\" for due dates, date locale, scroll height, accessible name, extra class." },
      ] },
      { title: "KanbanCard", rows: [
        { name: "id / columnId / title", type: "string", desc: "Required. `columnId` decides where it shows.", required: true },
        { name: "description", type: "string", desc: "Shown under the title, two lines at most." },
        { name: "labels", type: "{ text: string; color?: string }[]", desc: "Tag chips. Any CSS colour." },
        { name: "assignee", type: "string", desc: "Shown as initials." },
        { name: "priority", type: "low | medium | high | urgent", desc: "Coloured bar on the card edge." },
        { name: "dueDate", type: "string", desc: "`YYYY-MM-DD`. Highlighted when overdue or today." },
        { name: "reminder", type: "string", desc: "`YYYY-MM-DDTHH:mm`, local time. See `onReminderDue`." },
        { name: "starred", type: "boolean", desc: "Filled star; the Starred toggle filters on it." },
      ] },
      { title: "KanbanDraft (what the add form gives you)", rows: [
        { name: "columnId / title", type: "string", desc: "Always present.", required: true },
        { name: "description / assignee / priority / dueDate / reminder / starred", type: "as on KanbanCard", desc: "Only the fields the user filled in." },
        { name: "labels", type: "KanbanLabel[]", desc: "Tags typed in the form. Existing tags keep their colour." },
      ] },
    ],
    examples: [
      { title: "Add a card from the form", desc: "Give it an id, then keep the draft's fields as they are.", code: `onCardAdd={(draft) => setCards((c) => [...c, { ...draft, id: crypto.randomUUID() }])}` },
      { title: "Handle a reminder once", desc: "Clear `reminder` after it fires so a reload does not fire it again.", code: `onReminderDue={(card) => {\n  notify(\`Reminder: \${card.title}\`);\n  setCards((c) => c.map((x) => (x.id === card.id ? { ...x, reminder: undefined } : x)));\n}}` },
      { title: "Apply a move on your server", desc: "`moveKanbanCard` updates local state; send the same `KanbanMove` to your API.", code: `onCardMove={async (m) => {\n  setCards((c) => moveKanbanCard(c, m));\n  await fetch(\`/api/cards/\${m.cardId}/move\`, { method: "POST", body: JSON.stringify(m) });\n}}` },
    ],
    gotchas: ["It is controlled: nothing changes unless your handler updates `cards`. A missing handler hides its button.", "Mouse drag uses native drag and drop, which does not work with touch. Use the keyboard flow, or open your own move menu from `onCardClick`.", "`index` counts all cards in the target column, including ones hidden by a filter.", "Override the `--hkk-*` colour variables with `className` on the board. Values set on a parent element are ignored.", "On a dark page the add and edit form's field labels keep a fixed dark colour. Give `.hk-kanban-form` a light background in your CSS, or keep the board on a light surface.", "Keyboard: Space picks up and drops, arrows move, Escape drops in place, Enter opens."],
    related: ["CalendarPro", "FormCreator", "OrderStatusTracker", "Table"],
  },
  {
    kind: "component", stage: "light", category: "Forms", importNote: IMPORT, slug: "FormCreator", name: "FormCreator", pkg: PKG, tier: "pro",
    summary: "Builds a complete form from a list of field definitions, checks it on submit and hands you every value.",
    keywords: ["form creator", "form builder", "form", "fields", "validation", "required", "submit", "reset", "columns", "input", "select", "date", "file", "builder"],
    when: ["A form you can describe as data: sign-up, request, settings or intake forms.", "You want the `@usedevhooks/ui` controls, error messages and focus handling without wiring each one.", "The field list comes from configuration or an API."],
    minimal: `import { FormCreator } from "@usedevhooks/ui-pro";\n\n<FormCreator\n  title="Create an account"\n  submitLabel="Create account"\n  fields={[\n    { type: "text", name: "firstName", label: "First name", required: true },\n    { type: "email", name: "email", label: "Email", required: true },\n  ]}\n  onSubmit={(values) => console.log(values)}\n/>`,
    signature: `interface FormCreatorField {\n  type: FormCreatorFieldType;\n  name: string;            // key of the value in onSubmit, unique\n  label: string;\n  placeholder?: string; helperText?: string; required?: boolean;\n  options?: string[];      // select, radio\n  defaultValue?: string | boolean;\n  accept?: string; multiple?: boolean;          // file\n  onClick?: () => void;                         // button\n  fullWidth?: boolean;                          // with columns > 1\n  fromLabel?: string; toLabel?: string;         // daterange\n}\ntype FormCreatorValue = string | boolean | File[] | FormCreatorDateRange;\ntype FormCreatorValues = Record<string, FormCreatorValue>;\ndeclare function FormCreator(props: FormCreatorProps): JSX.Element;`,
    Demo: FormCreatorDemo, demoTitle: "A pickup request, two columns",
    api: [
      { title: "FormCreator props", rows: [
        { name: "fields", type: "FormCreatorField[]", desc: "Fields in display order.", required: true },
        { name: "title", type: "string", desc: "Heading above the form. Also names the form for screen readers." },
        { name: "subtext", type: "string", desc: "Short text under the heading." },
        { name: "onSubmit", type: "(values: FormCreatorValues) => void", desc: "Called with the values once every check passes." },
        { name: "onReset", type: "() => void", desc: "Called after Reset has restored the initial values." },
        { name: "submitLabel", type: "string", default: "\"Submit\"", desc: "Text of the automatic Submit button. Ignored if `fields` has its own `submit` field." },
        { name: "columns", type: "1 | 2 | 3", default: "1", desc: "Fields per row. The form stacks to one column when it is narrower than about 520 px." },
        { name: "className", type: "string", desc: "Extra class on the `<form>`. Use it to override the `--hkf-*` variables." },
      ] },
      { title: "Field types", rows: [
        { name: "text, email, password, number, url, tel, color, range, time", type: "string", desc: "Single-line inputs. `email` and `url` are also format-checked when filled in." },
        { name: "textarea", type: "string", desc: "Multi-line text." },
        { name: "select, radio", type: "string", desc: "One choice from `options`." },
        { name: "checkbox", type: "boolean", desc: "With `required` it must be ticked." },
        { name: "date", type: "\"YYYY-MM-DD\" | \"\"", desc: "Date picker. `defaultValue` takes `YYYY-MM-DD`." },
        { name: "daterange", type: "{ from: string; to: string }", desc: "Two date pickers, labelled by `fromLabel` and `toLabel` (default \"From\" and \"To\"). The end cannot be before the start." },
        { name: "file", type: "File[]", desc: "File uploader. Uses `accept` and `multiple`." },
        { name: "submit, reset, button", type: "none", desc: "Buttons, shown in one row under the fields. `button` runs its `onClick` and does not submit." },
      ] },
      { title: "Field keys", rows: [
        { name: "type / name / label", type: "string", desc: "Required. `name` is the key in the submitted values and must be unique. For buttons, `label` is the text.", required: true },
        { name: "placeholder", type: "string", desc: "Hint inside the control." },
        { name: "helperText", type: "string", desc: "Hint under the control. Shown for single-line inputs and `textarea` only." },
        { name: "required", type: "boolean", desc: "Blocks submit while empty and adds a `*` to the label." },
        { name: "options", type: "string[]", desc: "Choices for `select` and `radio`." },
        { name: "defaultValue", type: "string | boolean", desc: "Initial value: boolean for `checkbox`, string for everything else. Reset restores it." },
        { name: "accept / multiple", type: "string / boolean", desc: "`file` only." },
        { name: "onClick", type: "() => void", desc: "`button` only." },
        { name: "fullWidth", type: "boolean", desc: "With `columns` above 1, take the whole row." },
        { name: "fromLabel / toLabel", type: "string", desc: "`daterange` only." },
      ], note: "Checks on submit: `required`, a valid email for `email`, a valid URL for `url`, and an end date that is not before the start. Errors show under each field and focus moves to the first one." },
    ],
    examples: [
      { title: "Read the values", desc: "Dates are `YYYY-MM-DD` strings, a date range is `{ from, to }`, files are `File[]`.", code: `onSubmit={async (v) => {\n  const pickup = v.pickup as string;            // "2026-12-24" or ""\n  const window = v.window as { from: string; to: string };\n  const photos = v.photos as File[];\n  await api.book({ pickup, window, photoCount: photos.length });\n}}` },
      { title: "Your own submit button", desc: "A `submit` field replaces the automatic one and sits where you list it.", code: `fields={[\n  { type: "email", name: "email", label: "Email", required: true },\n  { type: "reset", name: "reset", label: "Clear" },\n  { type: "submit", name: "go", label: "Send invite" },\n]}` },
      { title: "Start with values", desc: "Set `defaultValue` on `color` and `range` too, or they submit an empty string until touched.", code: `fields={[\n  { type: "range", name: "budget", label: "Budget", defaultValue: "50" },\n  { type: "color", name: "brand", label: "Brand colour", defaultValue: "#1d4ed8" },\n  { type: "checkbox", name: "news", label: "Newsletter", defaultValue: true },\n]}` },
    ],
    gotchas: ["Give every field a unique `name`: it is the key of the value.", "`color` and `range` submit an empty string until the user changes them, unless you set a `defaultValue`.", "`helperText` is not shown for `select`, `radio`, `checkbox`, `date`, `daterange` or `file`. Put the hint in the label.", "Override colours with `className` on the form (`--hkf-ink`, `--hkf-muted`, `--hkf-danger`, `--hkf-gap`). Values set on a parent are ignored.", "The controls ship light colours only, so keep the form on a light surface.", "`@usedevhooks/ui` and both stylesheets must be installed."],
    related: ["Input", "Dropdown", "DatePicker", "FileUploader", "KanbanBoard"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "AreaChart", name: "AreaChart", pkg: PKG, tier: "pro",
    summary: "Overlapping or stacked areas with a hover guide and legend.",
    keywords: ["chart", "area", "stacked", "trend", "graph"],
    when: ["A trend where the filled volume matters, or parts that add up to a total."],
    minimal: `import { AreaChart } from "@usedevhooks/ui-pro";\n\n<AreaChart categories={["Jan", "Feb"]} series={[{ name: "Sales", data: [3, 5] }]} stacked />`,
    signature: `interface AreaChartProps {\n  categories: string[]; series: ChartSeries[]; stacked?: boolean; curved?: boolean;\n  fillOpacity?: number; height?: number; showGrid?: boolean; showLegend?: boolean;\n  valueFormat?: (n: number) => string; title?: ReactNode; description?: ReactNode;\n  ariaLabel?: string; className?: string;\n}`,
    Demo: AreaDemo, demoTitle: "Dispatched value per hub",
    api: [{ title: "Props", rows: [
      { name: "categories", type: "string[]", desc: "x labels.", required: true },
      { name: "series", type: "ChartSeries[]", desc: "One area per series.", required: true },
      { name: "stacked", type: "boolean", default: "false", desc: "Stack the series." },
      { name: "curved", type: "boolean", default: "true", desc: "Smooth the outline." },
      { name: "fillOpacity", type: "number", default: "0.25 / 0.7", desc: "0 to 1. Overlapping / stacked default." },
      { name: "height / showGrid / showLegend", type: "shared", desc: "Plot height (280), grid, legend." },
    ], note: chartNote }],
    examples: [{ title: "Flat edges", desc: "Turn curves off for step-like data.", code: `<AreaChart categories={cats} series={series} curved={false} />` }],
    gotchas: ["Stacked areas hide negative values. Keep data at 0 or above."],
    related: ["LineChart", "StackedBarChart"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "StackedBarChart", name: "StackedBarChart", pkg: PKG, tier: "pro",
    summary: "Stacked bars, vertical or horizontal, with an optional 100 % mode.",
    keywords: ["chart", "stacked", "bar", "share", "normalize", "graph"],
    when: ["Totals made of parts, per category.", "Comparing the mix, not the size (`normalize`)."],
    minimal: `import { StackedBarChart } from "@usedevhooks/ui-pro";\n\n<StackedBarChart categories={["Q1", "Q2"]} series={[{ name: "Web", data: [4, 6] }, { name: "App", data: [2, 5] }]} />`,
    signature: `interface StackedBarChartProps {\n  categories: string[]; series: ChartSeries[]; orientation?: "vertical" | "horizontal";\n  normalize?: boolean; showValues?: boolean; height?: number; showGrid?: boolean; showLegend?: boolean;\n  valueFormat?: (n: number) => string; title?: ReactNode; description?: ReactNode; ariaLabel?: string;\n  onSegmentClick?: (info: { category; series; value; categoryIndex; seriesIndex }) => void; className?: string;\n}`,
    Demo: StackedDemo, demoTitle: "Revenue by channel per quarter",
    api: [{ title: "Props", rows: [
      { name: "categories", type: "string[]", desc: "One bar per category.", required: true },
      { name: "series", type: "ChartSeries[]", desc: "Stacked in order, first at the bottom or left. Values at 0 or above.", required: true },
      { name: "orientation", type: "\"vertical\" | \"horizontal\"", desc: "Direction." },
      { name: "normalize", type: "boolean", desc: "Show each bar as 100 %." },
      { name: "showValues", type: "boolean", desc: "Segment values inside the bars when they fit." },
      { name: "onSegmentClick", type: "(info) => void", desc: "Segment clicked or activated by keyboard." },
    ], note: chartNote }],
    examples: [{ title: "Percent of total", desc: "Format the axis yourself when normalised.", code: `<StackedBarChart normalize valueFormat={(n) => \`\${Math.round(n)}%\`} categories={cats} series={series} />` }],
    gotchas: ["In `normalize` mode `valueFormat` receives a percentage (0 to 100), not the raw value."],
    related: ["BarChart", "AreaChart"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "RadarChart", name: "RadarChart", pkg: PKG, tier: "pro",
    summary: "Compare several series across three or more axes on a radar polygon.",
    keywords: ["chart", "radar", "spider", "compare", "scorecard", "graph"],
    when: ["Scoring a few options across the same criteria."],
    minimal: `import { RadarChart } from "@usedevhooks/ui-pro";\n\n<RadarChart axes={["Speed", "Cost", "Support"]} series={[{ name: "A", data: [8, 6, 7] }]} max={10} />`,
    signature: `interface RadarChartProps {\n  axes: string[]; series: ChartSeries[]; max?: number; levels?: number;\n  filled?: boolean; size?: number; showLegend?: boolean;\n  valueFormat?: (n: number) => string; title?: ReactNode; description?: ReactNode; ariaLabel?: string; className?: string;\n}`,
    Demo: RadarDemo, demoTitle: "Two couriers, five axes",
    api: [{ title: "Props", rows: [
      { name: "axes", type: "string[]", desc: "Three or more axis labels.", required: true },
      { name: "series", type: "ChartSeries[]", desc: "`data[i]` belongs to `axes[i]`.", required: true },
      { name: "max", type: "number", desc: "Value at the outer ring. Default: the largest value, rounded up." },
      { name: "levels", type: "number", default: "4", desc: "Number of rings." },
      { name: "filled", type: "boolean", default: "true", desc: "Fill the polygons." },
      { name: "size", type: "number", desc: "Diameter in px, at most 340." },
    ], note: chartNote }],
    examples: [{ title: "Fixed scale", desc: "Set `max` so two charts are comparable.", code: `<RadarChart axes={axes} series={series} max={10} levels={5} />` }],
    gotchas: ["Fewer than three axes does not draw a polygon.", "Set `max` yourself when you show several radars side by side."],
    related: ["BarChart", "GaugeChart"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "GaugeChart", name: "GaugeChart", pkg: PKG, tier: "pro",
    summary: "A half-circle meter with optional colour zones and a needle.",
    keywords: ["chart", "gauge", "meter", "kpi", "dial", "progress", "graph"],
    when: ["One number against a range: uptime, on-time rate, utilisation."],
    minimal: `import { GaugeChart } from "@usedevhooks/ui-pro";\n\n<GaugeChart value={72} display="72%" zones={[{ upTo: 40, color: "#ef4444" }, { upTo: 100, color: "#10b981" }]} />`,
    signature: `interface GaugeChartProps {\n  value: number; min?: number; max?: number; zones?: { upTo: number; color: string }[];\n  color?: string; label?: ReactNode; display?: ReactNode; size?: number;\n  valueFormat?: (n: number) => string; title?: ReactNode; description?: ReactNode; ariaLabel?: string; className?: string;\n}`,
    Demo: GaugeDemo, demoTitle: "Drag the slider",
    api: [{ title: "Props", rows: [
      { name: "value", type: "number", desc: "Current value.", required: true },
      { name: "min / max", type: "number", desc: "Range. Defaults to 0 and 100." },
      { name: "zones", type: "{ upTo, color }[]", desc: "Colour bands. With zones a needle marks the value; without, a single arc fills." },
      { name: "color", type: "string", desc: "Fill colour when no zones." },
      { name: "label", type: "ReactNode", desc: "Text under the value." },
      { name: "display", type: "ReactNode", desc: "Text shown instead of the formatted value." },
      { name: "size", type: "number", default: "240", desc: "Width in px." },
    ], note: chartNote }],
    examples: [{ title: "Single arc", desc: "Leave out `zones` for a plain progress meter.", code: `<GaugeChart value={64} label="Capacity" />` }],
    gotchas: ["Zones are inclusive upper bounds, in increasing order.", "Colours in `zones` are plain strings, so they do not follow the light/dark theme on their own."],
    related: ["DonutChart", "Sparkline"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "HeatmapChart", name: "HeatmapChart", pkg: PKG, tier: "pro",
    summary: "A row by column grid shaded by value, such as activity by hour.",
    keywords: ["chart", "heatmap", "grid", "density", "activity", "graph"],
    when: ["Finding busy and quiet periods across two dimensions."],
    minimal: `import { HeatmapChart } from "@usedevhooks/ui-pro";\n\n<HeatmapChart rows={["Mon", "Tue"]} columns={["9am", "10am"]} values={[[1, 5], [null, 3]]} showValues />`,
    signature: `interface HeatmapChartProps {\n  rows: string[]; columns: string[]; values: Array<Array<number | null>>;\n  color?: string; min?: number; max?: number; showValues?: boolean; cellHeight?: number;\n  valueFormat?: (n: number) => string; title?: ReactNode; description?: ReactNode; ariaLabel?: string;\n  onCellClick?: (cell: { row; column; value; rowIndex; columnIndex }) => void; className?: string;\n}`,
    Demo: HeatDemo, demoTitle: "Pickups by weekday and hour",
    api: [{ title: "Props", rows: [
      { name: "rows", type: "string[]", desc: "Row labels, top to bottom.", required: true },
      { name: "columns", type: "string[]", desc: "Column labels, left to right.", required: true },
      { name: "values", type: "(number | null)[][]", desc: "`values[row][column]`. `null` means no data.", required: true },
      { name: "color", type: "string", desc: "Base colour, faint (low) to solid (high)." },
      { name: "min / max", type: "number", desc: "Fix the scale. Default: the data range." },
      { name: "showValues", type: "boolean", desc: "Print the value in each cell when it fits." },
      { name: "cellHeight", type: "number", default: "32", desc: "Cell height in px." },
      { name: "onCellClick", type: "(cell) => void", desc: "Cell clicked or activated by keyboard." },
    ], note: chartNote }],
    examples: [{ title: "Fixed scale", desc: "Pin `min` and `max` to compare two heatmaps.", code: `<HeatmapChart rows={days} columns={hours} values={grid} min={0} max={20} />` }],
    gotchas: ["`values` must have one row per `rows` entry and one cell per `columns` entry.", "A `null` cell is drawn empty, a `0` cell is drawn as the lowest shade."],
    related: ["BarChart", "AreaChart"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "FunnelChart", name: "FunnelChart", pkg: PKG, tier: "pro",
    summary: "Stage-to-stage drop-off with conversion rates.",
    keywords: ["chart", "funnel", "conversion", "pipeline", "stages", "graph"],
    when: ["A process where each step loses some of the previous step (enquiry to delivery)."],
    minimal: `import { FunnelChart } from "@usedevhooks/ui-pro";\n\n<FunnelChart data={[{ label: "Visits", value: 12000 }, { label: "Paid", value: 610 }]} />`,
    signature: `interface FunnelChartProps {\n  data: ChartDatum[]; stageHeight?: number; showValues?: boolean;\n  valueFormat?: (n: number) => string; title?: ReactNode; description?: ReactNode; ariaLabel?: string;\n  onStageClick?: (stage: { label: string; value: number; index: number }) => void; className?: string;\n}`,
    Demo: FunnelDemo, demoTitle: "Enquiry to delivery",
    api: [{ title: "Props", rows: [
      { name: "data", type: "{ label, value, color? }[]", desc: "Stages from widest to narrowest, drawn in the order given.", required: true },
      { name: "stageHeight", type: "number", default: "48", desc: "Height of each stage in px." },
      { name: "showValues", type: "boolean", default: "true", desc: "Print `value · % of first stage` in each stage." },
      { name: "onStageClick", type: "(stage) => void", desc: "Stage clicked or activated by keyboard." },
    ], note: chartNote }],
    examples: [{ title: "Click to drill in", desc: "Use the stage label to open a list.", code: `<FunnelChart data={stages} onStageClick={(s) => openList(s.label)} />` }],
    gotchas: ["The chart does not sort. Pass stages widest first."],
    related: ["BarChart", "StackedBarChart"],
  },
];
