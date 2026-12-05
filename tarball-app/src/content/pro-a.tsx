import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAudioPlayer, useClickOutside, useIntersectionObserver, useOfflineQueue, useValidation, type ValidationSchema } from "@usedevhooks/hooks-pro";
import type { HookDoc } from "../types";
import { Demo, Log, Stat, Stats, fmtRs, simulateOnline, useLog } from "../demos/kit";

const PKG = "@usedevhooks/hooks-pro";

/* ----------------------------------------------------------- useValidation */
const ORDER_SCHEMA: ValidationSchema = {
  customer: [{ type: "required", message: "Customer name is required" }, { type: "minLength", value: 3, message: "At least 3 characters" }],
  email: [{ type: "required" }, { type: "email", message: "Enter a valid email address" }],
  amount: [{ type: "required" }, { type: "min", value: 1000, message: "Minimum order is Rs 1,000" }, { type: "max", value: 25000000, message: "Above Rs 2.5 crore needs approval" }],
  gstin: [{ type: "custom", validate: (v) => (!v || /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(String(v)) ? null : "Not a valid GSTIN (e.g. 33ABCDE1234F1Z5)") }],
  confirm: [{ type: "custom", validate: (v, all) => (v === all.email ? null : "Must match the email above") }],
};
const ORDER_INITIAL = { customer: "", email: "", amount: "", gstin: "", confirm: "" };

function UseValidationDemo() {
  const form = useValidation(ORDER_SCHEMA, ORDER_INITIAL);
  const [done, setDone] = useState<string | null>(null);
  const fields: Array<{ name: keyof typeof ORDER_INITIAL; label: string; placeholder: string }> = [
    { name: "customer", label: "Customer", placeholder: "Kovai Textiles" },
    { name: "email", label: "Email", placeholder: "accounts@kovaitextiles.example" },
    { name: "amount", label: "Order amount (Rs)", placeholder: "1250000" },
    { name: "gstin", label: "GSTIN (optional)", placeholder: "33ABCDE1234F1Z5" },
    { name: "confirm", label: "Confirm email", placeholder: "same as above" },
  ];
  return (
    <Demo title="A real form validated by a schema">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setDone(form.validateAll() ? `Order accepted: ${fmtRs(Number(form.values.amount))}` : "Fix the highlighted fields");
        }}
        style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}
      >
        {fields.map((f) => {
          const err = form.touched[f.name] ? form.errors[f.name] : undefined;
          return (
            <label key={f.name} style={{ display: "grid", gap: 4 }}>
              <span>{f.label}</span>
              <input
                className="field" placeholder={f.placeholder} value={String(form.values[f.name])}
                onChange={form.handleChange(f.name)} onBlur={form.handleBlur(f.name)}
                aria-invalid={err ? true : undefined} aria-describedby={err ? `err-${f.name}` : undefined}
              />
              {err && <span id={`err-${f.name}`} className="err" role="alert">{err}</span>}
            </label>
          );
        })}
        <div className="row" style={{ alignSelf: "end" }}>
          <button className="btn btn-primary" type="submit">Submit</button>
          <button className="btn" type="button" onClick={() => { form.reset(); setDone(null); }}>reset()</button>
        </div>
      </form>
      <Stats>
        <Stat label="isValid (no errors recorded yet)" value={String(form.isValid)} />
        <Stat label="errors" value={Object.keys(form.errors).length} />
        <Stat label="touched" value={Object.keys(form.touched).filter((k) => form.touched[k]).length} />
      </Stats>
      {done && <p role="status" style={{ margin: 0 }}><strong>{done}</strong></p>}
    </Demo>
  );
}

/* --------------------------------------------------------- useOfflineQueue */
function UseOfflineQueueDemo() {
  const { lines, push } = useLog(20);
  const serverDown = useRef(false);
  const [down, setDown] = useState(false);
  const [online, setOnline] = useState(true);
  const counter = useRef(1042);

  // apiCall and options are memoised: the hook re-creates its sync timer whenever they change identity.
  const apiCall = useCallback(async (endpoint: string, payloads: unknown[]) => {
    await new Promise((r) => setTimeout(r, 350));
    if (serverDown.current) throw new Error("503 from server");
    push(`SENT ${payloads.length} item(s) to ${endpoint}`);
  }, [push]);
  const options = useMemo(() => ({
    dbName: "hookify-demo-queue", storeName: "orders", syncInterval: 1500, backoffBase: 600, retryLimit: 4, batchSize: 3,
    callbacks: {
      saved: (item: { alias?: string }) => push(`saved: ${item.alias}`),
      failed: (item: { alias?: string }, err?: unknown) => push(`gave up on ${item.alias}: ${String(err)}`),
    },
  }), [push]);
  const q = useOfflineQueue(apiCall, options);

  const place = async () => {
    counter.current += 1;
    const id = await q.addToQueue({
      alias: `Order INV-${counter.current}`, endpoint: "/api/orders",
      payload: { invoice: counter.current, amount: 1250000 }, onSuccessKey: "saved", onErrorKey: "failed",
    });
    push(`queued #${id} (${online ? "online, will sync shortly" : "offline, waiting"})`);
  };

  return (
    <Demo title="Orders placed offline are stored in IndexedDB and replayed" hint="Go offline, place a few orders, then go online. The queue drains in batches. Turn on 'server fails' to watch retries with backoff.">
      <div className="row">
        <button className="btn btn-primary" type="button" onClick={place}>Place order ({fmtRs(1250000)})</button>
        <button className="btn" type="button" onClick={() => { const next = !online; setOnline(next); simulateOnline(next); push(next ? "network: online" : "network: offline"); }}>
          {online ? "Go offline" : "Go online"}
        </button>
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={down} onChange={(e) => { setDown(e.target.checked); serverDown.current = e.target.checked; }} />
          <span>server fails (503)</span>
        </label>
        <button className="btn" type="button" onClick={q.processQueue}>processQueue()</button>
      </div>
      <Stats>
        <Stat label="network" value={<><span className="dot" data-tone={online ? "ok" : "danger"} />{online ? "online" : "offline"}</>} />
        <Stat label="queue.length" value={q.queue.length} />
      </Stats>
      {q.queue.length > 0 && (
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {q.queue.map((item) => (
            <li key={item.id}>
              #{item.id} {item.alias} <span style={{ color: "var(--ink2)" }}>(attempts {item.attempts})</span>{" "}
              <button className="btn btn-sm" type="button" onClick={async () => { await q.removeItem(item.id); await q.refreshQueue(); }}>removeItem</button>
            </li>
          ))}
        </ul>
      )}
      <Log lines={lines} />
    </Demo>
  );
}

/* ---------------------------------------------------------- useAudioPlayer */
/** A short generated tone, so the demo needs no audio file. */
function makeToneUrl(seconds = 8, rate = 8000) {
  const n = seconds * rate;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const f = 330 + 110 * Math.floor(t); // steps up each second
    v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * f * t) * 0.25 * 32767, true);
  }
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function UseAudioPlayerDemo() {
  const a = useAudioPlayer();
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { const u = makeToneUrl(); setSrc(u); return () => URL.revokeObjectURL(u); }, []);
  return (
    <Demo title="A generated 8-second tone (no audio file needed)" hint="The tone steps up in pitch each second so you can hear seek and volume working. Lower your volume first.">
      <div className="row">
        <button className="btn" type="button" onClick={() => src && a.load(src)} disabled={!src}>load()</button>
        <button className="btn btn-primary" type="button" onClick={a.toggle} disabled={!a.ready}>{a.playing ? "Pause" : "Play"}</button>
        <button className="btn" type="button" onClick={a.toggleMute} disabled={!a.ready}>{a.muted ? "Unmute" : "Mute"}</button>
        <button className="btn" type="button" onClick={a.reset}>reset()</button>
      </div>
      <label className="row" style={{ gap: 8 }}>
        <span style={{ width: 72 }}>Position</span>
        <input type="range" min={0} max={a.duration || 1} step={0.1} value={a.currentTime} onChange={(e) => a.seek(Number(e.target.value))} disabled={!a.ready} aria-label="Seek" style={{ flex: 1, minWidth: 160 }} />
        <span className="num">{mmss(a.currentTime)} / {mmss(a.duration)}</span>
      </label>
      <label className="row" style={{ gap: 8 }}>
        <span style={{ width: 72 }}>Volume</span>
        <input type="range" min={0} max={1} step={0.05} value={a.volume} onChange={(e) => a.setVolume(Number(e.target.value))} aria-label="Volume" style={{ flex: 1, minWidth: 160 }} />
        <span className="num">{Math.round(a.volume * 100)}%</span>
      </label>
      <Stats>
        <Stat label="ready" value={String(a.ready)} />
        <Stat label="playing" value={String(a.playing)} />
        <Stat label="muted" value={String(a.muted)} />
      </Stats>
    </Demo>
  );
}

/* ------------------------------------------------- useIntersectionObserver */
const THRESHOLDS = [0, 0.5, 1];
function UseIntersectionObserverDemo() {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [freeze, setFreeze] = useState(false);
  const { ref, isIntersecting, entry } = useIntersectionObserver<HTMLDivElement>({ root, threshold: THRESHOLDS, freezeOnceVisible: freeze, rootMargin: "0px" });
  return (
    <Demo title="Scroll the box: the card below tracks its own visibility" hint="Turn on freezeOnceVisible, scroll the card into view once, then scroll away: the state stays frozen at its last value.">
      <label className="row" style={{ gap: 6 }}>
        <input type="checkbox" checked={freeze} onChange={(e) => setFreeze(e.target.checked)} />
        <span>freezeOnceVisible</span>
      </label>
      <div ref={setRoot} tabIndex={0} role="region" aria-label="Scrollable area" style={{ height: 180, overflow: "auto", border: "1px solid var(--line2)", borderRadius: "var(--r2)", background: "var(--surf2)" }}>
        <div style={{ height: 220, display: "grid", placeItems: "center", color: "var(--ink2)" }}>Scroll down ↓</div>
        <div ref={ref} style={{ margin: "0 16px", padding: 16, textAlign: "center", borderRadius: "var(--r2)", border: "1px solid var(--line2)", background: isIntersecting ? "color-mix(in srgb, var(--ok) 20%, var(--surf))" : "var(--surf)" }}>
          <span className="dot" data-tone={isIntersecting ? "ok" : undefined} />
          <strong>{isIntersecting ? "Visible" : "Hidden"}</strong>
        </div>
        <div style={{ height: 260 }} />
      </div>
      <Stats>
        <Stat label="isIntersecting" value={String(isIntersecting)} />
        <Stat label="intersectionRatio" value={entry ? entry.intersectionRatio.toFixed(2) : "no entry yet"} />
      </Stats>
    </Demo>
  );
}

/* ---------------------------------------------------------- useClickOutside */
function UseClickOutsideDemo() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const { lines, push } = useLog(8);
  const ref = useClickOutside<HTMLDivElement>(() => { push("outside interaction, closing"); setOpen(false); }, { enabled });
  return (
    <Demo title="A menu that closes when you click or tap elsewhere">
      <div className="row" style={{ alignItems: "flex-start", minHeight: 150 }}>
        <div ref={ref} style={{ position: "relative" }}>
          <button className="btn" type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Actions ▾</button>
          {open && (
            <div role="menu" style={{ position: "absolute", top: 36, left: 0, minWidth: 190, padding: 4, border: "1px solid var(--line2)", borderRadius: "var(--r2)", background: "var(--surf2)", zIndex: 5 }}>
              {["Download invoice", "Send reminder", "Mark as paid"].map((x) => (
                <button key={x} role="menuitem" className="btn" style={{ width: "100%", justifyContent: "flex-start", border: 0, background: "none" }} type="button" onClick={() => push(`chose "${x}" (inside)`)}>{x}</button>
              ))}
            </div>
          )}
        </div>
        <label className="row" style={{ gap: 6, marginLeft: "auto" }}>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          <span>enabled</span>
        </label>
      </div>
      <Log lines={lines} />
    </Demo>
  );
}

/* ================================================================== content */
export const PRO_A: HookDoc[] = [
  {
    slug: "useValidation", name: "useValidation", pkg: PKG, tier: "pro",
    summary: "Schema-driven form validation: rules per field, errors, touched state and input binders.",
    keywords: ["form", "validate", "schema", "rules", "email", "required", "pattern", "errors", "touched"],
    when: [
      "You have a form and want declarative rules instead of hand-written if chains.",
      "You want per-field errors that only show after a field is touched.",
      "You need cross-field checks, such as confirm-email or a date range.",
    ],
    minimal: `import { useValidation } from "@usedevhooks/hooks-pro";

const schema = {
  email: [{ type: "required" }, { type: "email" }],
  password: [{ type: "minLength", value: 8 }],
};

const { values, errors, handleChange, handleBlur, validateAll } =
  useValidation(schema, { email: "", password: "" });`,
    signature: `declare function useValidation<T extends Record<string, unknown>>(
  schema: ValidationSchema,
  initialValues: T,
): UseValidationReturn<T>;

type ValidationSchema = Record<string, ValidationRule[]>;
type ValidationRule =
  | { type: "required"; message?: string }
  | { type: "minLength" | "maxLength" | "min" | "max"; value: number; message?: string }
  | { type: "pattern"; value: RegExp; message?: string }
  | { type: "email"; message?: string }
  | { type: "custom"; validate: (value: unknown, values: Record<string, unknown>) => string | null };`,
    demoTitle: "A validated order form", Demo: UseValidationDemo,
    api: [
      {
        title: "Parameters",
        rows: [
          { name: "schema", type: "Record<string, ValidationRule[]>", required: true, desc: "Rules per field. Define it outside the component or memoize it." },
          { name: "initialValues", type: "T extends Record<string, unknown>", required: true, desc: "Initial field values. reset() returns to these." },
        ],
      },
      {
        title: "Rule types",
        rows: [
          { name: "required", type: "{ type; message? }", desc: "The field must not be empty." },
          { name: "minLength / maxLength", type: "{ type; value: number; message? }", desc: "Length limits on the value." },
          { name: "min / max", type: "{ type; value: number; message? }", desc: "Numeric limits." },
          { name: "pattern", type: "{ type; value: RegExp; message? }", desc: "The value must match the regular expression." },
          { name: "email", type: "{ type; message? }", desc: "The value must look like an email address." },
          { name: "custom", type: "{ type; validate(value, values) => string | null }", desc: "Return an error message, or null when valid. Receives all values for cross-field checks." },
        ],
      },
      {
        title: "Returns",
        rows: [
          { name: "values", type: "T", desc: "Current values." },
          { name: "errors", type: "Record<string, string>", desc: "Current error message per field." },
          { name: "touched", type: "Record<string, boolean>", desc: "Which fields have been touched." },
          { name: "isValid", type: "boolean", desc: "true when there are no errors." },
          { name: "setValue", type: "(field, value) => void", desc: "Set one value." },
          { name: "setValues", type: "(values: Partial<T>) => void", desc: "Set several values." },
          { name: "setTouched", type: "(field) => void", desc: "Mark a field touched (and validate it)." },
          { name: "validateField", type: "(field) => string | null", desc: "Validate one field and return its error." },
          { name: "validateAll", type: "() => boolean", desc: "Validate everything and mark all fields touched. Returns validity." },
          { name: "reset", type: "() => void", desc: "Reset to the initial values." },
          { name: "handleChange", type: "(field) => (e) => void", desc: "Binder for an input, textarea or select onChange." },
          { name: "handleBlur", type: "(field) => () => void", desc: "Binder for onBlur." },
        ],
      },
    ],
    examples: [
      {
        title: "Sign-up form with error messages",
        desc: "Show an error only after the field was touched.",
        code: `const { values, errors, touched, handleChange, handleBlur, validateAll } =
  useValidation(SCHEMA, { email: "", password: "" });

<input value={values.email} onChange={handleChange("email")} onBlur={handleBlur("email")} />
{touched.email && errors.email && <span role="alert">{errors.email}</span>}`,
      },
      {
        title: "Money limits in rupees",
        desc: "min and max compare numbers, so keep the value numeric or numeric-looking.",
        code: `const SCHEMA = {
  amount: [
    { type: "required" },
    { type: "min", value: 1000, message: "Minimum order is Rs 1,000" },
    { type: "max", value: 25000000, message: "Above Rs 2.5 crore needs approval" },
  ],
};`,
      },
      {
        title: "Cross-field rule",
        desc: "custom receives every value, so one field can depend on another.",
        code: `confirm: [{
  type: "custom",
  validate: (v, all) => (v === all.password ? null : "Passwords do not match"),
}]`,
      },
    ],
    gotchas: [
      "Keep schema stable (module scope or useMemo). A new schema object on every render makes validation re-run needlessly.",
      "handleChange reads e.target.value, so values arrive as strings. Convert them yourself (Number(values.amount)) before sending.",
      "Every rule except required also runs on an empty value: an empty string fails pattern and email, and Number(\"\") is 0 so it fails min. For an optional field use a custom rule that returns null when the value is empty (as the GSTIN field in the demo does).",
      "Only the first failing rule for a field is reported, so put required first.",
      "handleChange does not validate. Errors are computed on blur (setTouched), on validateField, and on validateAll. isValid is true until something has been validated, so run validateAll before trusting it.",
      "This validates in the browser for UX. Always validate again on the server.",
    ],
    related: ["useDebounce", "useOfflineQueue"],
  },
  {
    slug: "useOfflineQueue", name: "useOfflineQueue", pkg: PKG, tier: "pro",
    summary: "An IndexedDB queue that stores API calls while offline and replays them with batching and exponential-backoff retries.",
    keywords: ["offline", "queue", "sync", "indexeddb", "retry", "backoff", "batch", "pwa", "background"],
    when: [
      "Field staff or shop-floor users must keep working with poor connectivity.",
      "You want writes to survive a page reload and sync automatically when the network is back.",
      "You want retry limits, backoff and per-item success and failure callbacks.",
    ],
    minimal: `import { useOfflineQueue } from "@usedevhooks/hooks-pro";

const { queue, addToQueue } = useOfflineQueue(async (endpoint, payloads) => {
  await fetch(endpoint, { method: "POST", body: JSON.stringify({ items: payloads }) });
});

await addToQueue({ endpoint: "/api/orders", payload: { qty: 2 } });`,
    signature: `declare function useOfflineQueue(apiCall: ApiCallFn, options?: OfflineQueueOptions): {
  queue: QueueItem[];
  addToQueue: (input: QueueItemInput) => Promise<number>;
  processQueue: () => Promise<void>;
  removeItem: (id: number) => Promise<boolean>;
  refreshQueue: () => Promise<void>;
};

type ApiCallFn = (endpoint: string, payloads: unknown[], extras: Record<string, unknown>[]) => Promise<unknown>;`,
    demoTitle: "Place orders, go offline, come back", Demo: UseOfflineQueueDemo,
    api: [
      {
        title: "Parameters",
        rows: [
          { name: "apiCall", type: "(endpoint, payloads[], extras[]) => Promise<unknown>", required: true, desc: "Called with batched payloads during sync. Throw or reject to mark the batch as failed." },
          { name: "options", type: "OfflineQueueOptions", desc: "Optional configuration, see the next table." },
        ],
      },
      {
        title: "Options (OfflineQueueOptions)",
        rows: [
          { name: "dbName", type: "string", default: '"OfflineQueueDB"', desc: "IndexedDB database name." },
          { name: "storeName", type: "string", default: '"queueStore"', desc: "Object store name." },
          { name: "retryLimit", type: "number", default: "5", desc: "Maximum retries before an item is discarded." },
          { name: "backoffBase", type: "number", default: "2000", desc: "Base delay in ms for exponential backoff." },
          { name: "batchSize", type: "number", default: "5", desc: "Items sent per apiCall." },
          { name: "syncInterval", type: "number", default: "5000", desc: "Background sync interval in ms." },
          { name: "callbacks", type: "Record<string, (item, error?) => void>", default: "{}", desc: "Named handlers, referenced from items by onSuccessKey and onErrorKey." },
        ],
      },
      {
        title: "addToQueue input (QueueItemInput)",
        rows: [
          { name: "endpoint", type: "string", required: true, desc: "API endpoint passed to apiCall." },
          { name: "payload", type: "unknown", required: true, desc: "Data to send. Must be storable by IndexedDB." },
          { name: "alias", type: "string", desc: "Human-readable label." },
          { name: "extra", type: "Record<string, unknown>", desc: "Additional metadata, passed to apiCall in extras." },
          { name: "onSuccessKey", type: "string", desc: "Key in callbacks to call on success." },
          { name: "onErrorKey", type: "string", desc: "Key in callbacks to call when the item is given up on." },
        ],
      },
      {
        title: "Returns",
        rows: [
          { name: "queue", type: "QueueItem[]", desc: "Pending items. Each has id, createdAt and attempts plus the input fields." },
          { name: "addToQueue", type: "(input) => Promise<number>", desc: "Enqueue an item. Resolves to its auto-generated id." },
          { name: "processQueue", type: "() => Promise<void>", desc: "Trigger a sync manually." },
          { name: "removeItem", type: "(id: number) => Promise<boolean>", desc: "Delete an item by id from IndexedDB. It does not update queue state by itself, so call refreshQueue() afterwards." },
          { name: "refreshQueue", type: "() => Promise<void>", desc: "Re-read IndexedDB into state." },
        ],
      },
    ],
    examples: [
      {
        title: "Batched order sync",
        desc: "apiCall receives up to batchSize payloads for one endpoint, so one request can carry several items.",
        code: `useOfflineQueue(async (endpoint, payloads) => {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: payloads }),
  });
  if (!res.ok) throw new Error(String(res.status)); // triggers retry with backoff
}, { batchSize: 10, retryLimit: 3 });`,
      },
      {
        title: "Tell the user what happened",
        desc: "Wire per-item callbacks to toasts using keys.",
        code: `const { addToQueue } = useOfflineQueue(sync, {
  callbacks: {
    saved: (item) => toast.success(\`\${item.alias} synced\`),
    failed: (item) => toast.error(\`\${item.alias} could not be sent\`),
  },
});
await addToQueue({ alias: "Order INV-1043", endpoint: "/api/orders",
  payload: { amount: 1250000 }, onSuccessKey: "saved", onErrorKey: "failed" });`,
      },
      {
        title: "Let the user cancel a queued item",
        desc: "removeItem deletes it from IndexedDB before it is sent. Refresh the list afterwards.",
        code: `{queue.map((item) => (
  <li key={item.id}>
    {item.alias}
    <button onClick={async () => { await removeItem(item.id); await refreshQueue(); }}>Cancel</button>
  </li>
))}`,
      },
    ],
    gotchas: [
      "The queue lives in IndexedDB, so it needs a browser. It does nothing during server rendering.",
      "Sync runs when the browser fires online, on mount, and every syncInterval, and only while navigator.onLine is true. That flag only means a network interface is up; a failing server is handled by retries. addToQueue stores the item and does not send it immediately.",
      "Pass a stable apiCall and callbacks (useCallback and useMemo). Inline functions change on every render, which recreates the sync timer and triggers a sync attempt each render.",
      "Backoff is applied inside the sync pass: after a failed batch it waits backoffBase × 2^(attempt-1) ms per item before storing the new attempt count, so a pass with failures takes a while.",
      "After retryLimit failed attempts an item is discarded and its error callback runs. Persist a copy yourself if losing it matters.",
      "Make the server endpoint idempotent. A batch can be sent twice if the network drops after the server accepted it.",
      "Use a distinct dbName per app or per user on a shared origin so queues do not mix.",
      "Payloads must be structured-cloneable. Functions and DOM nodes cannot be stored.",
    ],
    related: ["useNetworkStatus", "useApi", "useValidation"],
  },
  {
    slug: "useAudioPlayer", name: "useAudioPlayer", pkg: PKG, tier: "pro",
    summary: "Audio playback state: play, pause, seek, volume, mute and live progress. One audio element per hook instance.",
    keywords: ["audio", "sound", "music", "player", "mp3", "volume", "seek", "media", "podcast"],
    when: [
      "You are building a podcast, voice-note or notification-sound player with your own UI.",
      "You need several independent players on one page.",
    ],
    minimal: `import { useAudioPlayer } from "@usedevhooks/hooks-pro";

const a = useAudioPlayer();
<button onClick={() => a.load("/song.mp3", true)}>Play</button>`,
    signature: `declare function useAudioPlayer(): UseAudioPlayerReturn;

interface AudioPlayerState {
  playing: boolean; currentTime: number; duration: number;
  volume: number; muted: boolean; ready: boolean;
}
interface UseAudioPlayerReturn extends AudioPlayerState {
  load: (src: string, autoPlay?: boolean) => void;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  reset: () => void;
}`,
    demoTitle: "Load, play, seek and mix a generated tone", Demo: UseAudioPlayerDemo,
    api: [
      { title: "Parameters", rows: [{ name: "(none)", type: "—", desc: "This hook takes no arguments." }] },
      {
        title: "State",
        rows: [
          { name: "playing", type: "boolean", desc: "Whether a track is currently playing." },
          { name: "currentTime", type: "number", desc: "Current time in seconds." },
          { name: "duration", type: "number", desc: "Total duration in seconds. 0 until metadata loads." },
          { name: "volume", type: "number", desc: "Volume from 0 to 1." },
          { name: "muted", type: "boolean", desc: "Muted flag." },
          { name: "ready", type: "boolean", desc: "true once metadata has loaded." },
        ],
      },
      {
        title: "Controls",
        rows: [
          { name: "load", type: "(src: string, autoPlay?: boolean) => void", desc: "Load a source and optionally start it." },
          { name: "play", type: "() => Promise<void>", desc: "Play the current source. Rejects if the browser blocks autoplay." },
          { name: "pause", type: "() => void", desc: "Pause playback." },
          { name: "toggle", type: "() => void", desc: "Toggle play and pause." },
          { name: "seek", type: "(time: number) => void", desc: "Jump to a time in seconds." },
          { name: "setVolume", type: "(vol: number) => void", desc: "Set volume from 0 to 1." },
          { name: "toggleMute", type: "() => void", desc: "Toggle mute." },
          { name: "reset", type: "() => void", desc: "Reset the player state." },
        ],
      },
    ],
    examples: [
      {
        title: "A simple podcast row",
        desc: "Show progress as text and let the user scrub with a range input.",
        code: `const a = useAudioPlayer();
<button onClick={a.toggle}>{a.playing ? "Pause" : "Play"}</button>
<input type="range" min={0} max={a.duration || 1} value={a.currentTime}
  onChange={(e) => a.seek(Number(e.target.value))} />`,
      },
      {
        title: "Play a sound on an action",
        desc: "load(src, true) loads and starts in one call, from a click so autoplay is allowed.",
        code: `const chime = useAudioPlayer();
<button onClick={() => { placeOrder(); chime.load("/sounds/success.mp3", true); }}>
  Place order
</button>`,
      },
      {
        title: "Two independent players",
        desc: "Each hook call owns its own audio element.",
        code: `const music = useAudioPlayer();
const voice = useAudioPlayer();`,
      },
    ],
    gotchas: [
      "Browsers block audio until the user interacts. Call play or load(src, true) from a click handler, and catch the rejection of play().",
      "duration is 0 and ready is false until the audio metadata loads. Disable seek controls until ready.",
      "When a track ends, playing becomes false and currentTime returns to 0. The hook has no ended flag, so for playlists track the position yourself.",
      "The hook creates the audio element on the client; it does nothing during server rendering.",
      "Use a blob or object URL for generated audio, and revoke it when you are done.",
    ],
    related: ["useHotkeys", "useEventListener"],
  },
  {
    slug: "useIntersectionObserver", name: "useIntersectionObserver", pkg: PKG, tier: "pro",
    summary: "Know whether an element is visible in the viewport or a scroll container.",
    keywords: ["visibility", "scroll", "lazy", "infinite", "sentinel", "reveal", "impression", "viewport", "observer"],
    when: [
      "Lazy-load images or components just before they scroll into view.",
      "Load the next page when a sentinel at the end of a list becomes visible.",
      "Animate in on scroll, or record an impression once.",
    ],
    minimal: `import { useIntersectionObserver } from "@usedevhooks/hooks-pro";

const { ref, isIntersecting } = useIntersectionObserver({ freezeOnceVisible: true });
return <img ref={ref} src={isIntersecting ? realSrc : placeholder} />;`,
    signature: `declare function useIntersectionObserver<T extends Element = HTMLElement>(
  options?: UseIntersectionObserverOptions,
): UseIntersectionObserverReturn<T>;

interface UseIntersectionObserverReturn<T extends Element> {
  ref: React.RefObject<T>;
  entry: IntersectionObserverEntry | null;
  isIntersecting: boolean;
}`,
    demoTitle: "Scroll the box; the card reports its visibility", Demo: UseIntersectionObserverDemo,
    api: [
      {
        title: "Options (UseIntersectionObserverOptions)",
        rows: [
          { name: "root", type: "Element | Document | null", default: "null", desc: "The element used as the viewport. null means the browser viewport." },
          { name: "rootMargin", type: "string", default: '"0px"', desc: 'Margin around the root, CSS-like, e.g. "0px 0px -100px 0px".' },
          { name: "threshold", type: "number | number[]", default: "0", desc: "A ratio or list of ratios at which the observer reports." },
          { name: "freezeOnceVisible", type: "boolean", default: "false", desc: "After the target has been visible, stop observing and keep the last state." },
          { name: "enabled", type: "boolean", default: "true", desc: "Turn observation on or off without unmounting." },
        ],
      },
      {
        title: "Returns",
        rows: [
          { name: "ref", type: "RefObject<T>", desc: "Attach to the element to observe." },
          { name: "entry", type: "IntersectionObserverEntry | null", desc: "The latest entry, or null before the first callback." },
          { name: "isIntersecting", type: "boolean", desc: "true while the target intersects the root." },
        ],
      },
    ],
    examples: [
      {
        title: "Infinite scroll sentinel",
        desc: "Fetch the next page when the marker below the list is visible. rootMargin starts loading early.",
        code: `const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: "0px 0px 300px 0px" });
useEffect(() => { if (isIntersecting && hasMore) loadMore(); }, [isIntersecting]);
return <><List rows={rows} /><div ref={ref} aria-hidden /></>;`,
      },
      {
        title: "Reveal once",
        desc: "freezeOnceVisible keeps the card shown after you scroll past it.",
        code: `const { ref, isIntersecting } = useIntersectionObserver<HTMLDivElement>({
  threshold: 0.2, freezeOnceVisible: true,
});
<div ref={ref} className={isIntersecting ? "fade-in" : "invisible"}>…</div>`,
      },
      {
        title: "Observe inside a scroll container",
        desc: "Pass the container as root, held in state so the hook sees it after mount.",
        code: `const [root, setRoot] = useState<HTMLElement | null>(null);
const { ref, isIntersecting } = useIntersectionObserver({ root });
<div ref={setRoot} style={{ overflow: "auto", height: 300 }}>…<div ref={ref} />…</div>`,
      },
    ],
    gotchas: [
      "A new threshold array on every render can recreate the observer. Define arrays outside the component.",
      "The hook does nothing on the server or where IntersectionObserver is missing; isIntersecting stays false.",
      "Elements with display: none never intersect. Observe a wrapper that has layout.",
      "The element behind ref is read when the effect runs. If you render it conditionally and it mounts later, it is not observed until an option changes; keep the element mounted and toggle enabled instead.",
      "With freezeOnceVisible the observer is disconnected for good; toggle enabled or remount to observe again.",
    ],
    related: ["useResizeObserver", "useEventListener"],
  },
  {
    slug: "useClickOutside", name: "useClickOutside", pkg: PKG, tier: "pro",
    summary: "Run a handler when a pointer or focus event happens outside an element. Built for menus, modals and popovers.",
    keywords: ["outside", "dropdown", "popover", "menu", "modal", "dismiss", "close", "blur", "click away"],
    when: [
      "You need a dropdown, popover or menu to close when the user clicks elsewhere.",
      "You want touch devices handled too, not just mouse clicks.",
    ],
    minimal: `import { useClickOutside } from "@usedevhooks/hooks-pro";

const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));
return open ? <div ref={ref}>menu…</div> : null;`,
    signature: `declare function useClickOutside<T extends HTMLElement = HTMLElement>(
  handler: (event: ClickOutsideEvent) => void,
  options?: UseClickOutsideOptions,
): React.RefObject<T>;

type ClickOutsideEvent = MouseEvent | TouchEvent | FocusEvent;`,
    demoTitle: "A dropdown that closes on outside clicks", Demo: UseClickOutsideDemo,
    api: [
      {
        title: "Parameters",
        rows: [
          { name: "handler", type: "(event: ClickOutsideEvent) => void", required: true, desc: "Called for each outside interaction." },
          { name: "options", type: "UseClickOutsideOptions", desc: "Optional, see the next table." },
        ],
      },
      {
        title: "Options (UseClickOutsideOptions)",
        rows: [
          { name: "enabled", type: "boolean", default: "true", desc: "Turn the listener on or off." },
          { name: "events", type: "Array<keyof DocumentEventMap>", default: '["mousedown", "touchstart"]', desc: "Which DOM events count as an outside interaction. The defaults fire before click." },
        ],
      },
      { title: "Returns", rows: [{ name: "(return value)", type: "RefObject<T>", desc: "A ref to spread onto the element to protect." }] },
    ],
    examples: [
      {
        title: "Dismiss a popover",
        desc: "Only listen while it is open, using enabled.",
        code: `const ref = useClickOutside<HTMLDivElement>(() => setOpen(false), { enabled: open });
return <div ref={ref}>{open && <Popover />}</div>;`,
      },
      {
        title: "Also close when focus leaves",
        desc: "Add a focus event for keyboard users.",
        code: `const ref = useClickOutside<HTMLDivElement>(close, {
  events: ["mousedown", "touchstart", "focusin"],
});`,
      },
      {
        title: "Confirm before discarding",
        desc: "The handler gets the event, so you can inspect its target.",
        code: `useClickOutside<HTMLDivElement>((e) => {
  if (dirty && !confirm("Discard unsaved changes?")) return;
  closeEditor();
});`,
      },
    ],
    gotchas: [
      "Listeners run in the capture phase, so they still fire if an inner handler calls stopPropagation.",
      "Portals render outside the element's DOM subtree. A click in a portaled child counts as outside unless you put the ref on a wrapper that contains it.",
      "Pair it with an Escape key handler; click-outside alone is not accessible.",
      "No-op during server rendering.",
    ],
    related: ["useHotkeys", "useEventListener"],
  },
];

/* keep the references the bundler would otherwise tree-shake in unused-import checks */

