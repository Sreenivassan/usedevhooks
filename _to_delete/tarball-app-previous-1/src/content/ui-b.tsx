import { useMemo, useState } from "react";
import {
  BarChart, DonutChart, LineChart, OrderStatusTracker, PieChart, Sparkline, Table, ToastProvider, useTable, useToast,
  formatDate, formatTime, type TableColumn, type ToastType,
} from "@usedevhooks/ui";
import type { HookDoc } from "../types";
import { Demo, Log, Stat, Stats, fmtRs, useLog } from "../demos/kit";
import { ORDERS, type Order } from "../demos/data";

const PKG = "@usedevhooks/ui";
const IMPORT = `import "@usedevhooks/ui/styles"; // once, in main.tsx`;

/* ------------------------------------------------------------------- Table */
const COLUMNS: TableColumn<Order>[] = [
  { key: "id", header: "Order", sortable: true, render: (o) => <strong>{o.id}</strong> },
  { key: "customer", header: "Customer", sortable: true },
  { key: "city", header: "City" },
  { key: "status", header: "Status" },
  { key: "courier", header: "Courier" },
  { key: "value", header: "Value", align: "right", sortable: true, sortValue: (o) => o.value, render: (o) => fmtRs(o.value), textValue: (o) => String(o.value) },
];
const FILTERS = ["status", "courier", "channel"] as const;

function TableDemo() {
  const [picked, setPicked] = useState<Order[]>([]);
  const { lines, push } = useLog(6);
  return (
    <Demo title="Search, sort, filter, select, export and paginate" hint="Click a header to sort (asc, desc, off). Use the + button for more filters. Export downloads a CSV in your browser.">
      <div className="scroll-x" role="region" aria-label="Orders table" tabIndex={0}>
      <Table
        data={ORDERS} columns={COLUMNS} rowKey="id" searchable searchPlaceholder="Search orders…" filter={FILTERS} itemName="orders" pageSize={5}
        selectable onSelectionChange={(_, rows) => setPicked(rows)} columnToggle exportable exportFileName="orders.csv"
        rowActions={[{ label: "View order", onClick: (o) => push(`View ${o.id}`) }, { label: "Mark delayed", onClick: (o) => push(`Flag ${o.id} as delayed`) }]}
      />
      </div>
      <Stats>
        <Stat label="selected rows" value={picked.length} />
        <Stat label="selected value" value={fmtRs(picked.reduce((s, o) => s + o.value, 0))} />
      </Stats>
      <Log lines={lines} />
    </Demo>
  );
}

/* ----------------------------------------------------------------- useTable */
const CARD_FILTERS = ["status"] as const;
function UseTableDemo() {
  const t = useTable({ data: ORDERS, columns: COLUMNS, filter: CARD_FILTERS, rowKey: "id", pageSize: 4 });
  const status = t.filters[0];
  return (
    <Demo title="Your own markup, the hook's state" hint="This list is plain divs. Search, filter and paging all come from useTable().">
      <div className="row">
        <input className="field" placeholder="Search…" aria-label="Search orders" value={t.query} onChange={(e) => t.setQuery(e.target.value)} />
        {status?.options.map((o) => (
          <button key={o} type="button" className="btn btn-sm" aria-pressed={status.values.includes(o)} onClick={() => t.toggleFilterValue("status", o)}
            style={status.values.includes(o) ? { background: "color-mix(in srgb, var(--accent) 22%, var(--surf2))", borderColor: "var(--accent)" } : undefined}>{o}</button>
        ))}
        {t.hasActiveFilters && <button type="button" className="btn btn-sm" onClick={t.clearFilters}>Clear</button>}
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
        {t.rows.map((o) => (
          <li key={o.id} className="panel" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span><strong>{o.id}</strong> {o.customer}<span style={{ color: "var(--ink2)" }}> ({o.status})</span></span>
            <span className="num">{fmtRs(o.value)}</span>
          </li>
        ))}
        {t.rows.length === 0 && <li style={{ color: "var(--ink2)" }}>No orders match.</li>}
      </ul>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="num">{t.from}-{t.to} of {t.total}</span>
        <span className="row"><button type="button" className="btn btn-sm" onClick={t.prevPage} disabled={t.page === 0}>Prev</button>
          <button type="button" className="btn btn-sm" onClick={t.nextPage} disabled={t.page >= t.pageCount - 1}>Next</button></span>
      </div>
    </Demo>
  );
}

/* ------------------------------------------------------------------- Toast */
function ToastButtons() {
  const { addToast, toasts } = useToast();
  const types: ToastType[] = ["success", "info", "warning", "error"];
  return (
    <>
      <div className="row">
        {types.map((type) => (
          <button key={type} className="btn" type="button" onClick={() => addToast({ type, message: `${type[0].toUpperCase()}${type.slice(1)}: order PKG-4819 ${type === "error" ? "failed to sync" : "updated"}` })}>{type}</button>
        ))}
        <button className="btn" type="button" onClick={() => addToast({ type: "info", message: "Stays until you close it", duration: 0 })}>no auto-dismiss</button>
      </div>
      <Stats><Stat label="toasts on screen" value={toasts.length} /></Stats>
    </>
  );
}
function ToastDemo() {
  return (
    <Demo title="Fire a toast from anywhere in the provider" hint="The whole site is already wrapped in ToastProvider (see main.tsx).">
      <ToastButtons />
    </Demo>
  );
}
function ToastScopedDemo() {
  return (
    <ToastProvider defaultDuration={8000}><ToastDemo /></ToastProvider>
  );
}

/* ------------------------------------------------------ OrderStatusTracker */
const STEPS = [
  { key: "placed", label: "Placed", description: "Order received" },
  { key: "packed", label: "Packed", description: "Ready at warehouse" },
  { key: "shipped", label: "Shipped", description: "With the courier" },
  { key: "delivered", label: "Delivered", description: "At the customer" },
];
function TrackerDemo() {
  const [active, setActive] = useState("shipped");
  return (
    <Demo title="Move the active step">
      <OrderStatusTracker steps={STEPS} activeStep={active} />
      <div className="row">
        {STEPS.map((s) => (
          <button key={s.key} type="button" className="btn btn-sm" aria-pressed={active === s.key} onClick={() => setActive(s.key)}
            style={active === s.key ? { borderColor: "var(--accent)" } : undefined}>{s.label}</button>
        ))}
      </div>
    </Demo>
  );
}

/* ------------------------------------------------------------------ Charts */
const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const lakh = (n: number) => (n >= 10000000 ? `Rs ${(n / 10000000).toFixed(2)} Cr` : n >= 100000 ? `Rs ${(n / 100000).toFixed(1)} L` : fmtRs(n));
const REVENUE = [
  { name: "Dealer", data: [4200000, 5100000, 4800000, 6300000, 7200000, 6900000] },
  { name: "Web", data: [1100000, 1400000, 1250000, 1900000, 2300000, 2100000] },
];

function BarDemo() {
  const [horizontal, setHorizontal] = useState(false);
  const { lines, push } = useLog(4);
  return (
    <Demo title="Grouped bars with Indian rupee labels" hint="Hover for a tooltip, click a legend entry to hide a series, click a bar for the callback.">
      <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={horizontal} onChange={(e) => setHorizontal(e.target.checked)} /><span>horizontal</span></label>
      <BarChart title="Monthly sales" description="Sample data" categories={MONTHS} series={REVENUE} valueFormat={lakh} orientation={horizontal ? "horizontal" : "vertical"} height={260}
        onBarClick={(b) => push(`${b.series} ${b.category}: ${fmtRs(b.value)}`)} />
      <Log lines={lines} />
    </Demo>
  );
}
function LineDemo() {
  const [curved, setCurved] = useState(true);
  return (
    <Demo title="Two lines, curved or straight">
      <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={curved} onChange={(e) => setCurved(e.target.checked)} /><span>curved</span></label>
      <LineChart title="Orders per week" categories={["W1", "W2", "W3", "W4", "W5", "W6"]} curved={curved} height={240}
        series={[{ name: "Placed", data: [42, 55, 49, 63, 71, 68] }, { name: "Delivered", data: [38, 47, 46, 55, 60, 64] }]} />
    </Demo>
  );
}
const STATUS_COUNT = (() => {
  const m = new Map<string, number>();
  ORDERS.forEach((o) => m.set(o.status, (m.get(o.status) ?? 0) + 1));
  return [...m.entries()].map(([label, value]) => ({ label, value }));
})();
function PieDemo() {
  const [picked, setPicked] = useState("none");
  return (
    <Demo title="Orders by status (from the sample table)">
      <PieChart title="Status share" data={STATUS_COUNT} onSliceClick={(s) => setPicked(`${s.label}: ${s.value}`)} />
      <Stats><Stat label="last clicked slice" value={picked} /></Stats>
    </Demo>
  );
}
function DonutDemo() {
  const byCourier = useMemo(() => {
    const m = new Map<string, number>();
    ORDERS.forEach((o) => m.set(o.courier, (m.get(o.courier) ?? 0) + o.value));
    return [...m.entries()].map(([label, value]) => ({ label, value }));
  }, []);
  return (
    <Demo title="Order value by courier, total in the middle">
      <DonutChart title="Value by courier" data={byCourier} valueFormat={fmtRs} centerLabel="Total value" centerValue={lakh(byCourier.reduce((s, d) => s + d.value, 0))} />
    </Demo>
  );
}
function SparkDemo() {
  const series = [12, 14, 13, 18, 21, 19, 24, 27, 25, 31];
  return (
    <Demo title="Inline trends for KPI tiles and tables">
      <div className="row" style={{ gap: 24, alignItems: "flex-end" }}>
        <div><div style={{ color: "var(--ink2)", fontSize: 11 }}>line</div><Sparkline data={series} /></div>
        <div><div style={{ color: "var(--ink2)", fontSize: 11 }}>line, filled, curved</div><Sparkline data={series} fill curved width={160} height={40} /></div>
        <div><div style={{ color: "var(--ink2)", fontSize: 11 }}>bars</div><Sparkline data={series} type="bar" width={120} height={32} color="var(--ok)" /></div>
      </div>
    </Demo>
  );
}

/* -------------------------------------------------------------- formatDate */
function FormatDemo() {
  const [iso, setIso] = useState("2026-07-23T23:30:00.000Z");
  const d = new Date(iso);
  const valid = !Number.isNaN(d.getTime());
  return (
    <Demo title="The same instant in UTC and Asia/Kolkata" hint="The instant 23:30 UTC is already the next day in India. That is what the timeZone option is for.">
      <label style={{ display: "grid", gap: 4, maxWidth: 360 }}>
        <span>ISO date-time (UTC)</span>
        <input className="field" value={iso} onChange={(e) => setIso(e.target.value)} aria-invalid={valid ? undefined : true} />
      </label>
      {valid ? (
        <Stats>
          <Stat label="formatDate(d)" value={formatDate(d)} />
          <Stat label="convert, UTC" value={formatDate(d, { convert: true })} />
          <Stat label="convert, Asia/Kolkata" value={formatDate(d, { convert: true, timeZone: "Asia/Kolkata" })} />
          <Stat label="dd/mm/yyyy, Kolkata" value={formatDate(d, { convert: true, format: "dd/mm/yyyy", timeZone: "Asia/Kolkata" })} />
          <Stat label="formatTime(d)" value={formatTime(d)} />
          <Stat label="12h, Kolkata" value={formatTime(d, { hour12: true, timeZone: "Asia/Kolkata" })} />
        </Stats>
      ) : <p className="err" role="alert" style={{ margin: 0 }}>Not a valid date.</p>}
    </Demo>
  );
}

const chartSharedNote = "Shared by every chart in ui and ui-pro: `title`, `description`, `valueFormat`, `showLegend`, `height`, `ariaLabel`, `className`. Colours come from `--hkc-1` to `--hkc-8`.";

export const UI_B: HookDoc[] = [
  {
    kind: "component", stage: "light", category: "Data", importNote: IMPORT, slug: "Table", name: "Table", pkg: PKG, tier: "free",
    summary: "A data table with search, sorting, a filter bar, row selection, column toggle, CSV export, row actions and pagination.",
    keywords: ["table", "grid", "datatable", "sort", "filter", "pagination", "csv", "export", "rows"],
    when: ["A list of records people need to search, sort and filter.", "You want CSV export and row selection without wiring them."],
    minimal: `import { Table } from "@usedevhooks/ui";\n\n<Table data={orders} rowKey="id" columns={[{ key: "id", header: "Order", sortable: true }, { key: "customer", header: "Customer" }]} searchable pageSize={10} />`,
    signature: `declare function Table<T>(props: TableProps<T>): JSX.Element;\n\ninterface TableColumn<T> {\n  key: string; header: ReactNode;\n  render?: (row: T) => ReactNode;\n  align?: "left" | "center" | "right"; width?: string;\n  sortable?: boolean; sortValue?: (row: T) => string | number;\n  searchable?: boolean; filterable?: boolean;\n  textValue?: (row: T) => string;\n}`,
    Demo: TableDemo, demoTitle: "Twelve sample orders, five per page",
    api: [
      { title: "Table props", rows: [
        { name: "columns", type: "TableColumn<T>[]", desc: "Column definitions.", required: true },
        { name: "data", type: "T[]", desc: "Row data.", required: true },
        { name: "rowKey", type: "keyof T | (row) => string | number", desc: "Unique key per row.", required: true },
        { name: "searchable", type: "boolean", default: "false", desc: "Search box across columns." },
        { name: "searchPlaceholder", type: "string", default: "\"Search…\"", desc: "Search box placeholder." },
        { name: "pageSize", type: "number", desc: "Rows per page. Omit to turn paging off." },
        { name: "filter", type: "TableFilter<T>", desc: "Fields to filter by: a name, a filter object, or a list of those." },
        { name: "maxVisibleFilters", type: "number", default: "3", desc: "Filters shown up front. The rest are added with +." },
        { name: "itemName", type: "string", default: "\"rows\"", desc: "Noun in the \"3 of 8 orders\" counter." },
        { name: "selectable", type: "boolean", default: "false", desc: "Checkbox column." },
        { name: "selectedKeys", type: "(string | number)[]", desc: "Controlled selection." },
        { name: "onSelectionChange", type: "(keys, rows) => void", desc: "Selection changed." },
        { name: "columnToggle", type: "boolean", default: "false", desc: "Show/hide columns button." },
        { name: "exportable", type: "boolean", default: "false", desc: "CSV download button." },
        { name: "exportFileName", type: "string", default: "\"table.csv\"", desc: "CSV file name." },
        { name: "rowActions", type: "{ label, onClick(row) }[]", desc: "Per-row menu." },
        { name: "onRowClick", type: "(row) => void", desc: "Row click handler." },
        { name: "selectedKey", type: "string | number", desc: "Key of the single highlighted row." },
        { name: "emptyMessage", type: "string", default: "\"No data\"", desc: "Shown with no rows." },
        { name: "className", type: "string", default: "\"\"", desc: "Extra class." },
      ] },
      { title: "TableColumn", rows: [
        { name: "key", type: "string", desc: "Unique key, and the default field read from each row.", required: true },
        { name: "header", type: "ReactNode", desc: "Header content.", required: true },
        { name: "render", type: "(row) => ReactNode", desc: "Custom cell. Defaults to `String(row[key])`." },
        { name: "align", type: "\"left\" | \"center\" | \"right\"", desc: "Text alignment." },
        { name: "width", type: "string", desc: "Column width, e.g. `120px`." },
        { name: "sortable", type: "boolean", desc: "Click to sort." },
        { name: "sortValue", type: "(row) => string | number", desc: "Value used for sorting." },
        { name: "searchable", type: "boolean", desc: "Limit global search to flagged columns." },
        { name: "textValue", type: "(row) => string", desc: "Plain text used for search, filter and CSV." },
      ] },
    ],
    examples: [{ title: "Filters you define once", desc: "A filter is a constant: one field, a group, or a typed filter object.", code: `const status_FILTER = "status";\nconst Name_FILTER = { key: "customer", label: "Name", type: "text" } as const;\n\n<Table data={orders} columns={cols} rowKey="id" filter={[status_FILTER, Name_FILTER, ["courier", "channel"]]} />` }],
    gotchas: ["Define `columns` and `filter` outside the component, or memoise them, so derived filter options are not rebuilt on every render.", "Money columns: give `textValue` a plain number so search and CSV do not contain `Rs`.", "Filters are AND-ed together; several values inside one filter are OR-ed."],
    related: ["useTable", "Dropdown", "Toast"],
  },
  {
    kind: "component", category: "Data", importNote: IMPORT, slug: "useTable", name: "useTable", pkg: PKG, tier: "free",
    summary: "The headless state behind Table: search, sort, filters, pagination, selection, column visibility and CSV.",
    keywords: ["useTable", "table", "headless", "hook", "pagination", "filter", "sort", "selection"],
    when: ["You need table behaviour with your own markup (cards, a virtualised list).", "You want the same search and filter rules as `Table`."],
    minimal: `import { useTable } from "@usedevhooks/ui";\n\nconst t = useTable({ data: orders, columns, filter: ["status"], pageSize: 10 });\nt.rows.map((o) => <div key={o.id}>{o.id}</div>);`,
    signature: `declare function useTable<T>(options: UseTableOptions<T>): UseTableReturn<T>;`,
    Demo: UseTableDemo, demoTitle: "A card list with status chips",
    api: [
      { title: "Options", rows: [
        { name: "data", type: "T[]", desc: "Row data.", required: true },
        { name: "columns", type: "TableColumn<T>[]", desc: "Used for search text, sort, export and filter labels.", required: true },
        { name: "filter", type: "TableFilter<T>", desc: "Fields the user may filter by." },
        { name: "pageSize", type: "number", desc: "Rows per page. Omit or 0 for none." },
        { name: "rowKey", type: "keyof T | (row) => key", desc: "Needed for selection. Defaults to the index." },
        { name: "selectedKeys / onSelectionChange", type: "controlled selection", desc: "Control the selection yourself." },
        { name: "initialQuery / initialSort / initialFilters / initialHiddenColumns", type: "initial state", desc: "Starting search, sort, filter values and hidden columns." },
      ] },
      { title: "Returns", rows: [
        { name: "rows", type: "T[]", desc: "Rows for the current page." },
        { name: "total / totalAll", type: "number", desc: "Rows after search and filters / rows in `data`." },
        { name: "query / setQuery", type: "string / (q) => void", desc: "Global search." },
        { name: "sort / toggleSort", type: "TableSort / (key) => void", desc: "Asc, desc, off." },
        { name: "filters", type: "TableFilterState[]", desc: "One entry per filter: `key`, `label`, `options`, `values`, `text`, `active`." },
        { name: "setFilter / toggleFilterValue / setFilterText", type: "functions", desc: "Change filter selections." },
        { name: "clearFilter / clearFilters / hasActiveFilters", type: "functions / boolean", desc: "Reset filters." },
        { name: "page / setPage / pageCount / nextPage / prevPage / pageItems", type: "paging", desc: "Zero-based page state and a numbered pager model." },
        { name: "from / to", type: "number", desc: "1-based row range on this page." },
        { name: "selectedKeys / selectedRows / isSelected / toggleRow / togglePage / clearSelection", type: "selection", desc: "Row selection." },
        { name: "visibleColumns / hiddenColumns / toggleColumn / showAllColumns", type: "columns", desc: "Column visibility." },
        { name: "toCsv", type: "() => string", desc: "CSV of all matching rows, in sort order." },
      ] },
    ],
    examples: [{ title: "Text filter", desc: "Use a typed filter object for a free-text box.", code: `const NAME = { key: "customer", label: "Name", type: "text" } as const;\nconst t = useTable({ data, columns, filter: NAME });\nt.setFilterText("customer", "kovai");` }],
    gotchas: ["Keep `columns` and `filter` stable between renders.", "Changing search, sort or a filter returns to page 1."],
    related: ["Table"],
  },
  {
    kind: "component", category: "Feedback", importNote: IMPORT, slug: "Toast", name: "Toast", pkg: PKG, tier: "free",
    summary: "Toast notifications: wrap the app in ToastProvider, then call useToast().addToast anywhere inside.",
    keywords: ["toast", "notification", "snackbar", "alert", "ToastProvider", "useToast", "message"],
    when: ["Short confirmations and errors that should not block the page.", "You want one place to trigger notifications from any component."],
    minimal: `import { ToastProvider, useToast } from "@usedevhooks/ui";\n\n<ToastProvider><App /></ToastProvider>\n\nconst { addToast } = useToast();\naddToast({ type: "success", message: "Saved" });`,
    signature: `interface ToastOptions { message: string; type?: "success" | "error" | "warning" | "info"; duration?: number }\ndeclare function useToast(): { toasts: ToastItem[]; addToast(o: ToastOptions): string; removeToast(id: string): void };\ndeclare const ToastProvider: FC<{ children: ReactNode; defaultDuration?: number }>;`,
    Demo: ToastScopedDemo, demoTitle: "Four toast types",
    api: [
      { title: "ToastProvider props", rows: [
        { name: "children", type: "ReactNode", desc: "App content.", required: true },
        { name: "defaultDuration", type: "number", default: "4000", desc: "Auto-dismiss in ms. `0` means manual close." },
      ] },
      { title: "useToast() returns", rows: [
        { name: "addToast", type: "({ message, type?, duration? }) => string", desc: "Show a toast and get its id. `type` defaults to `info`." },
        { name: "removeToast", type: "(id: string) => void", desc: "Dismiss one toast." },
        { name: "toasts", type: "ToastItem[]", desc: "Toasts currently on screen." },
      ] },
    ],
    examples: [{ title: "Confirm a background save", desc: "Call it after the work finishes.", code: `const { addToast } = useToast();\nawait save();\naddToast({ type: "success", message: "Order saved" });` }],
    gotchas: ["`useToast()` throws outside a `ToastProvider`.", "Use `duration: 0` for messages that need to be dismissed by the user."],
    related: ["CalendarPro", "useOfflineQueue"],
  },
  {
    kind: "component", stage: "light", category: "Feedback", importNote: IMPORT, slug: "OrderStatusTracker", name: "OrderStatusTracker", pkg: PKG, tier: "free",
    summary: "A step tracker for order or progress states: completed, active and pending steps.",
    keywords: ["order", "status", "tracker", "stepper", "progress", "shipment", "delivery"],
    when: ["Showing where an order is (Placed, Packed, Shipped, Delivered).", "Any linear process with named steps."],
    minimal: `import { OrderStatusTracker } from "@usedevhooks/ui";\n\n<OrderStatusTracker steps={[{ key: "placed", label: "Placed" }, { key: "shipped", label: "Shipped" }]} activeStep="shipped" />`,
    signature: `interface OrderStep { key: string; label: string; description?: string; icon?: string }\ninterface OrderStatusTrackerProps { steps: OrderStep[]; activeStep: string; className?: string }\ndeclare const OrderStatusTracker: FC<OrderStatusTrackerProps>;`,
    Demo: TrackerDemo, demoTitle: "Click a step name to make it active",
    api: [{ title: "Props", rows: [
      { name: "steps", type: "{ key, label, description?, icon? }[]", desc: "Ordered steps.", required: true },
      { name: "activeStep", type: "string", desc: "`key` of the current step.", required: true },
      { name: "className", type: "string", default: "\"\"", desc: "Extra class." },
    ], note: "Steps before the active one render as completed, later ones as pending." }],
    examples: [{ title: "Map your status to a step", desc: "Keep a map from your API status to a step key.", code: `const STEP = { PACKED: "packed", OUT: "shipped", DONE: "delivered" } as const;\n<OrderStatusTracker steps={steps} activeStep={STEP[order.status]} />` }],
    gotchas: ["`activeStep` must match a step `key`.", "`icon` is a string (an emoji or short text), not a component."],
    related: ["Table", "KanbanBoard"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "BarChart", name: "BarChart", pkg: PKG, tier: "free",
    summary: "Vertical or horizontal bars. Several series are grouped side by side. Dependency-free SVG.",
    keywords: ["chart", "bar", "column", "graph", "revenue", "svg"],
    when: ["Comparing categories or a few series over time.", "You need hover tooltips, a legend and keyboard-friendly click handlers."],
    minimal: `import { BarChart } from "@usedevhooks/ui";\n\n<BarChart categories={["Jan", "Feb"]} series={[{ name: "Sales", data: [120000, 180000] }]} />`,
    signature: `interface BarChartProps {\n  categories: string[]; series: ChartSeries[];\n  orientation?: "vertical" | "horizontal"; height?: number;\n  showGrid?: boolean; showLegend?: boolean; showValues?: boolean;\n  valueFormat?: (n: number) => string;\n  title?: ReactNode; description?: ReactNode; ariaLabel?: string;\n  onBarClick?: (info: BarClickInfo) => void; className?: string;\n}`,
    Demo: BarDemo, demoTitle: "Monthly sales, Dealer and Web",
    api: [{ title: "Props", rows: [
      { name: "categories", type: "string[]", desc: "One label per group.", required: true },
      { name: "series", type: "{ name, data, color? }[]", desc: "One or more series, grouped side by side.", required: true },
      { name: "orientation", type: "\"vertical\" | \"horizontal\"", default: "\"vertical\"", desc: "Columns or rows." },
      { name: "height", type: "number", default: "280", desc: "Plot height in px." },
      { name: "showGrid", type: "boolean", desc: "Grid lines." },
      { name: "showLegend", type: "boolean", desc: "Legend with toggles. Default on for several series." },
      { name: "showValues", type: "boolean", desc: "Print the value on each bar." },
      { name: "valueFormat", type: "(n: number) => string", desc: "Format axis, labels and tooltip." },
      { name: "onBarClick", type: "(info: BarClickInfo) => void", desc: "Click or keyboard activation: `category`, `series`, `value`, indexes." },
    ], note: chartSharedNote }],
    examples: [{ title: "Indian number format", desc: "Pass any formatter to `valueFormat`.", code: `const inr = (n: number) => \`Rs \${n.toLocaleString("en-IN")}\`;\n<BarChart categories={cats} series={series} valueFormat={inr} />` }],
    gotchas: ["`series[i].data` needs one number per category.", "Charts fill the width of their container, so give the parent a width."],
    related: ["LineChart", "StackedBarChart", "Sparkline"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "LineChart", name: "LineChart", pkg: PKG, tier: "free",
    summary: "One or more lines, straight or curved, with a hover guide and a legend.",
    keywords: ["chart", "line", "trend", "time series", "graph"],
    when: ["A trend over ordered categories such as days or weeks."],
    minimal: `import { LineChart } from "@usedevhooks/ui";\n\n<LineChart categories={["Mon", "Tue", "Wed"]} series={[{ name: "Visits", data: [3, 9, 6] }]} curved />`,
    signature: `interface LineChartProps {\n  categories: string[]; series: ChartSeries[];\n  curved?: boolean; showPoints?: boolean; height?: number;\n  showGrid?: boolean; showLegend?: boolean; yMin?: number; yMax?: number;\n  valueFormat?: (n: number) => string; title?: ReactNode; description?: ReactNode;\n  ariaLabel?: string; className?: string;\n}`,
    Demo: LineDemo, demoTitle: "Placed vs delivered orders",
    api: [{ title: "Props", rows: [
      { name: "categories", type: "string[]", desc: "One label per x point.", required: true },
      { name: "series", type: "ChartSeries[]", desc: "One line per series.", required: true },
      { name: "curved", type: "boolean", desc: "Smooth curves." },
      { name: "showPoints", type: "boolean", default: "true", desc: "Dots on data points." },
      { name: "height", type: "number", default: "280", desc: "Plot height in px." },
      { name: "yMin / yMax", type: "number", desc: "Fix the y range. Otherwise it fits the data and includes 0." },
      { name: "showGrid / showLegend / valueFormat", type: "shared", desc: "See the shared chart props." },
    ], note: chartSharedNote }],
    examples: [{ title: "Fixed scale", desc: "Pin the y axis to 0-100.", code: `<LineChart categories={days} series={[{ name: "Uptime", data }]} yMin={0} yMax={100} />` }],
    gotchas: ["The y axis includes 0 unless you set `yMin`.", "There is no click callback on lines. For clicks use `BarChart`."],
    related: ["AreaChart", "BarChart", "Sparkline"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "PieChart", name: "PieChart", pkg: PKG, tier: "free",
    summary: "A pie with percentage labels, a legend and a slice click callback.",
    keywords: ["chart", "pie", "share", "proportion", "graph"],
    when: ["Showing parts of a whole with few slices."],
    minimal: `import { PieChart } from "@usedevhooks/ui";\n\n<PieChart data={[{ label: "Mobile", value: 60 }, { label: "Web", value: 40 }]} />`,
    signature: `interface PieChartProps {\n  data: ChartDatum[]; innerRadius?: number; size?: number;\n  showLabels?: boolean; centerLabel?: ReactNode; centerValue?: ReactNode;\n  showLegend?: boolean; valueFormat?: (n: number) => string;\n  title?: ReactNode; description?: ReactNode; ariaLabel?: string;\n  onSliceClick?: (s: { label: string; value: number; index: number }) => void;\n  className?: string;\n}`,
    Demo: PieDemo, demoTitle: "Orders by status",
    api: [{ title: "Props", rows: [
      { name: "data", type: "{ label, value, color? }[]", desc: "One slice per item. Zero and negative values are skipped.", required: true },
      { name: "innerRadius", type: "number", default: "0", desc: "Hole size as a fraction of the radius." },
      { name: "size", type: "number", desc: "Diameter in px. Fits the width, at most 260." },
      { name: "showLabels", type: "boolean", desc: "Percentages on slices big enough." },
      { name: "showLegend", type: "boolean", default: "true", desc: "Legend with toggles." },
      { name: "onSliceClick", type: "(slice) => void", desc: "Slice clicked or activated by keyboard." },
    ], note: chartSharedNote }],
    examples: [{ title: "Click to filter", desc: "Use `onSliceClick` to drive a table filter.", code: `<PieChart data={byStatus} onSliceClick={(s) => setStatus(s.label)} />` }],
    gotchas: ["Many tiny slices are unreadable. Group the tail into \"Other\"."],
    related: ["DonutChart", "BarChart"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "DonutChart", name: "DonutChart", pkg: PKG, tier: "free",
    summary: "A pie with a hole and the total (or your own text) in the middle.",
    keywords: ["chart", "donut", "ring", "share", "total", "graph"],
    when: ["Parts of a whole where the total matters too."],
    minimal: `import { DonutChart } from "@usedevhooks/ui";\n\n<DonutChart data={[{ label: "SwiftEx", value: 60 }, { label: "RoadRun", value: 40 }]} centerLabel="Orders" />`,
    signature: `type DonutChartProps = Omit<PieChartProps, "innerRadius"> & { innerRadius?: number };\ndeclare function DonutChart(props: DonutChartProps): JSX.Element;`,
    Demo: DonutDemo, demoTitle: "Order value by courier",
    api: [{ title: "Props", rows: [
      { name: "innerRadius", type: "number", default: "0.62", desc: "Hole size as a fraction of the radius." },
      { name: "centerLabel", type: "ReactNode", default: "\"Total\"", desc: "Small text under the centre value." },
      { name: "centerValue", type: "ReactNode", desc: "Centre text. Defaults to the total." },
      { name: "...PieChartProps", type: "see PieChart", desc: "Every other PieChart prop works the same." },
    ], note: chartSharedNote }],
    examples: [{ title: "Custom centre", desc: "Show a formatted total.", code: `<DonutChart data={data} valueFormat={fmtRs} centerValue="Rs 43.1 L" centerLabel="Total value" />` }],
    gotchas: ["The default centre value is the raw total. Pass `centerValue` when you use a custom `valueFormat`."],
    related: ["PieChart", "GaugeChart"],
  },
  {
    kind: "component", category: "Charts", importNote: IMPORT, slug: "Sparkline", name: "Sparkline", pkg: PKG, tier: "free",
    summary: "A tiny inline line or bar chart for KPI tiles and table cells.",
    keywords: ["sparkline", "chart", "trend", "mini", "kpi", "inline"],
    when: ["A trend next to a number, without axes or a legend."],
    minimal: `import { Sparkline } from "@usedevhooks/ui";\n\n<Sparkline data={[3, 5, 4, 8, 7, 9]} fill />`,
    signature: `interface SparklineProps {\n  data: number[]; type?: "line" | "bar"; width?: number; height?: number;\n  color?: string; fill?: boolean; curved?: boolean; showLast?: boolean;\n  ariaLabel?: string; className?: string;\n}`,
    Demo: SparkDemo, demoTitle: "Line, filled and bar sparklines",
    api: [{ title: "Props", rows: [
      { name: "data", type: "number[]", desc: "Values to plot.", required: true },
      { name: "type", type: "\"line\" | \"bar\"", default: "\"line\"", desc: "Line or bars." },
      { name: "width / height", type: "number", desc: "Size in px." },
      { name: "color", type: "string", desc: "Any CSS colour. Default: the first chart colour." },
      { name: "fill", type: "boolean", desc: "Fill under the line." },
      { name: "curved", type: "boolean", desc: "Smooth the line." },
      { name: "showLast", type: "boolean", default: "true", desc: "Dot on the last value (line only)." },
      { name: "ariaLabel", type: "string", desc: "Default: \"Trend, N values, from A to B\"." },
    ] }],
    examples: [{ title: "In a table cell", desc: "Give the column a `render` that returns a sparkline.", code: `{ key: "trend", header: "7 days", render: (r) => <Sparkline data={r.last7} width={80} height={24} /> }` }],
    gotchas: ["It has no tooltip or axis. Use `LineChart` when the numbers need to be read."],
    related: ["LineChart", "Table"],
  },
  {
    kind: "component", category: "Dates", importNote: IMPORT, slug: "formatDate", name: "formatDate", pkg: PKG, tier: "free",
    summary: "Format a Date or ISO string as a date or a time in a chosen time zone. Defaults to UTC.",
    keywords: ["formatDate", "formatTime", "date", "time", "timezone", "kolkata", "iso", "format"],
    when: ["Sending picker values to an API as ISO strings or dd/mm/yyyy.", "Showing a date in a specific time zone such as Asia/Kolkata."],
    minimal: `import { formatDate, formatTime } from "@usedevhooks/ui";\n\nformatDate(d, { convert: true, format: "dd/mm/yyyy", timeZone: "Asia/Kolkata" });\nformatTime(d, { hour12: true, timeZone: "Asia/Kolkata" });`,
    signature: `declare function formatDate(value: Date | string | null | undefined, options?: { convert?: boolean; format?: "dd/mm/yyyy" | "yyyy/mm/dd"; timeZone?: string }): string;\ndeclare function formatTime(value: Date | string | null | undefined, options?: { hour12?: boolean; seconds?: boolean; timeZone?: string }): string;`,
    Demo: FormatDemo, demoTitle: "One instant, two time zones",
    api: [
      { title: "formatDate options", rows: [
        { name: "convert", type: "boolean", default: "false", desc: "`false` returns the raw UTC ISO string, `true` returns the formatted date." },
        { name: "format", type: "\"dd/mm/yyyy\" | \"yyyy/mm/dd\"", default: "\"yyyy/mm/dd\"", desc: "Output format when `convert` is true." },
        { name: "timeZone", type: "string", default: "\"UTC\"", desc: "IANA zone that decides the calendar day." },
      ] },
      { title: "formatTime options", rows: [
        { name: "hour12", type: "boolean", default: "false", desc: "12-hour clock." },
        { name: "seconds", type: "boolean", default: "false", desc: "Include seconds." },
        { name: "timeZone", type: "string", default: "\"UTC\"", desc: "IANA zone." },
      ] },
    ],
    examples: [{ title: "India time by default", desc: "Wrap it once for your app.", code: `const ist = { timeZone: "Asia/Kolkata" } as const;\nexport const day = (d: Date) => formatDate(d, { convert: true, format: "dd/mm/yyyy", ...ist });` }],
    gotchas: ["The default time zone is UTC, not the browser's. Pass `timeZone` for local dates.", "`convert: false` returns a UTC ISO string with the `Z` suffix."],
    related: ["DatePicker", "Calendar"],
  },
];
