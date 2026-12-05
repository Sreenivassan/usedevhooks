import { useEffect, useRef, useState } from "react";
import {
  generateUUID,
  useApi,
  useBrowserId,
  useClip,
  useDebounce,
  useEventListener,
  useMediaQuery,
  useNetworkStatus,
  useStorage,
  useUUID,
} from "@usedevhooks/hooks";
import type { HookDoc } from "../types";
import { Demo, Log, Stat, Stats, fmtRs, simulateOnline, useLog } from "../demos/kit";

const API = `${import.meta.env.BASE_URL}demo-api`;
const PKG = "@usedevhooks/hooks";

/* ------------------------------------------------------------------ useApi */
interface Customer { id: number; name: string; city: string; outstanding: number }

function UseApiDemo() {
  const { trigger, loading, error } = useApi({ baseURL: API });
  const [id, setId] = useState("2");
  const [result, setResult] = useState<Customer | Customer[] | null>(null);

  const loadAll = async () => {
    setUnexpected(null);
    const { data } = await trigger<{ users: Customer[] }>({ endpoint: "users.json", params: { page: 1 }, abortPrevious: true });
    setResult(data ? data.users : null);
  };
  const [unexpected, setUnexpected] = useState<string | null>(null);
  const loadOne = async () => {
    setUnexpected(null);
    const { data, error: err } = await trigger<Customer>({ endpoint: "users/:id.json", slugs: { id } });
    // A host that rewrites unknown paths to index.html answers 200 with HTML, so also check the shape.
    if (!err && !(data && typeof data === "object" && "id" in data)) setUnexpected("The response was not the customer JSON this demo expects.");
    setResult(err ? null : data && typeof data === "object" && "id" in data ? data : null);
  };

  const rows = Array.isArray(result) ? result : result ? [result] : [];
  return (
    <Demo title="useApi against a static JSON API served by this site" hint="Try id 99: the file does not exist. On a normal static host that is a 404 and error is filled in; trigger never throws unless you ask it to.">
      <div className="row">
        <button className="btn" type="button" onClick={loadAll}>GET /users.json?page=1</button>
        <label className="row" style={{ gap: 6 }}>
          <span>id</span>
          <input className="field" style={{ width: 72 }} value={id} onChange={(e) => setId(e.target.value)} inputMode="numeric" aria-label="Customer id" />
        </label>
        <button className="btn" type="button" onClick={loadOne}>GET /users/:id.json</button>
      </div>
      <Stats>
        <Stat label="loading" value={String(loading)} />
        <Stat label="error.status" value={error?.status ?? "none"} />
        <Stat label="error.isNetworkError" value={error ? String(error.isNetworkError) : "none"} />
      </Stats>
      {error && <p className="err" role="alert" style={{ margin: 0 }}>{error.message}</p>}
      {!error && unexpected && <p className="err" role="alert" style={{ margin: 0 }}>{unexpected}</p>}
      {rows.length > 0 && (
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {rows.map((c) => <li key={c.id}>{c.name}, {c.city}: outstanding <strong className="num">{fmtRs(c.outstanding)}</strong></li>)}
        </ul>
      )}
    </Demo>
  );
}

/* -------------------------------------------------------------- useBrowserId */
function UseBrowserIdDemo() {
  const cookie = useBrowserId({ key: "hookifyDemoCookie", expiryDays: 30 });
  const local = useBrowserId({ key: "hookifyDemoLocal", storage: "local" });
  const session = useBrowserId({ key: "hookifyDemoSession", storage: "session" });
  const [made, setMade] = useState<string | null>(null);

  const forget = () => {
    document.cookie = "hookifyDemoCookie=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    localStorage.removeItem("hookifyDemoLocal");
    sessionStorage.removeItem("hookifyDemoSession");
    location.reload();
  };
  return (
    <Demo title="Three ids, three storage backends" hint="Reload the page: all three come back unchanged. Close the tab and reopen it: the session id changes, the other two survive.">
      <Stats>
        <Stat label='storage: "cookie" (30 days)' value={cookie ?? "null (before mount)"} />
        <Stat label='storage: "local"' value={local ?? "null"} />
        <Stat label='storage: "session"' value={session ?? "null"} />
      </Stats>
      <div className="row">
        <button className="btn" type="button" onClick={() => setMade(generateUUID())}>generateUUID()</button>
        <button className="btn" type="button" onClick={forget}>Forget ids and reload</button>
        {made && <code className="code-inline">{made}</code>}
      </div>
    </Demo>
  );
}

/* ------------------------------------------------------------------- useClip */
function UseClipDemo() {
  const [text, setText] = useState("accounts@kovaitextiles.example");
  const { copy, copied, value, error, reset } = useClip({ timeout: 2500 });
  return (
    <Demo title="Copy any text, with a transient copied flag">
      <div className="row">
        <input className="field" style={{ flex: 1, minWidth: 200 }} value={text} onChange={(e) => setText(e.target.value)} aria-label="Text to copy" />
        <button className="btn" type="button" onClick={() => copy(text)}>{copied ? "Copied" : "Copy"}</button>
        <button className="btn" type="button" onClick={reset}>reset()</button>
      </div>
      <Stats>
        <Stat label="copied" value={String(copied)} />
        <Stat label="value" value={value ?? "null"} />
        <Stat label="error" value={error ? error.message : "null"} />
      </Stats>
      <input className="field" placeholder="Paste here to check what was copied" aria-label="Paste target" />
    </Demo>
  );
}

/* --------------------------------------------------------------- useDebounce */
function UseDebounceDemo() {
  const [text, setText] = useState("");
  const [delay, setDelay] = useState(500);
  const [leading, setLeading] = useState(false);
  const debounced = useDebounce(text, delay, { leading });
  const keystrokes = useRef(0);
  const [calls, setCalls] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setCalls((c) => c + 1);
  }, [debounced]);

  return (
    <Demo title="Type quickly; the debounced value trails behind">
      <div className="row">
        <input
          className="field" style={{ flex: 1, minWidth: 200 }} value={text} placeholder="Search customers…" aria-label="Search text"
          onChange={(e) => { keystrokes.current += 1; setText(e.target.value); }}
        />
      </div>
      <div className="row">
        <label className="row" style={{ gap: 6 }}>
          <span>delay</span>
          <input type="range" min={100} max={1500} step={100} value={delay} onChange={(e) => setDelay(Number(e.target.value))} aria-label="Delay in milliseconds" />
          <span className="num">{delay} ms</span>
        </label>
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={leading} onChange={(e) => setLeading(e.target.checked)} />
          <span>options.leading</span>
        </label>
      </div>
      <Stats>
        <Stat label="raw value" value={text || "empty"} />
        <Stat label="debounced value" value={debounced || "empty"} />
        <Stat label="keystrokes" value={keystrokes.current} />
        <Stat label="effect runs (would-be API calls)" value={calls} />
      </Stats>
    </Demo>
  );
}

/* ---------------------------------------------------------- useEventListener */
function UseEventListenerDemo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(false);
  const { lines, push, clear } = useLog();

  useEventListener("keydown", (e) => push(`window heard keydown "${e.key}"`));
  useEventListener("keydown", (e) => push(`box heard keydown "${e.key}"${stop ? " (stopPropagation)" : ""}`), boxRef, undefined, stop);
  useEventListener("click", () => push("box heard click"), boxRef);

  return (
    <Demo title="One window listener and one scoped to the box" hint="Focus the box (click or Tab to it) and press keys. With stopPropagation on, the window listener stays silent for keys pressed inside the box.">
      <div
        ref={boxRef} tabIndex={0} role="group" aria-label="Event target box"
        style={{ padding: 20, border: "1px dashed var(--line2)", borderRadius: "var(--r2)", textAlign: "center", background: "var(--surf2)" }}
      >
        Click me, or focus me and press a key
      </div>
      <div className="row">
        <label className="row" style={{ gap: 6 }}>
          <input type="checkbox" checked={stop} onChange={(e) => setStop(e.target.checked)} />
          <span>stopPropagation on the box listener</span>
        </label>
        <button className="btn btn-sm" type="button" onClick={clear}>Clear log</button>
      </div>
      <Log lines={lines} />
    </Demo>
  );
}

/* ------------------------------------------------------------- useMediaQuery */
function Query({ q, label }: { q: string; label: string }) {
  const matches = useMediaQuery(q);
  return (
    <Stat label={label} value={<><span className="dot" data-tone={matches ? "ok" : undefined} />{matches ? "matches" : "no match"}</>} />
  );
}
function UseMediaQueryDemo() {
  const [custom, setCustom] = useState("(min-width: 1100px)");
  return (
    <Demo title="Resize the window or change your OS settings" hint="Queries update live; no resize listener to write.">
      <Stats>
        <Query q="(min-width: 640px)" label="(min-width: 640px)" />
        <Query q="(min-width: 1024px)" label="(min-width: 1024px)" />
        <Query q="(prefers-color-scheme: dark)" label="prefers-color-scheme: dark" />
        <Query q="(prefers-reduced-motion: reduce)" label="prefers-reduced-motion" />
        <Query q="(pointer: coarse)" label="pointer: coarse (touch)" />
      </Stats>
      <div className="row">
        <input className="field" style={{ flex: 1, minWidth: 220 }} value={custom} onChange={(e) => setCustom(e.target.value)} aria-label="Custom media query" />
      </div>
      <Stats><Query q={custom} label="your query" /></Stats>
    </Demo>
  );
}

/* ---------------------------------------------------------------- useStorage */
function UseStorageDemo() {
  const [cart, setCart, clearCart] = useStorage<number>("local", "hookify-demo-cart", 1250000);
  const [draft, setDraft, clearDraft] = useStorage<string>("session", "hookify-demo-draft", "");
  const raw = typeof window === "undefined" ? null : window.localStorage.getItem("hookify-demo-cart");
  return (
    <Demo title="localStorage and sessionStorage, typed" hint="Open this page in a second tab and change the amount: the first tab updates (cross-tab sync is on by default).">
      <div className="row">
        <span>Order total <strong className="num">{fmtRs(cart)}</strong></span>
        <button className="btn btn-sm" type="button" onClick={() => setCart((c) => c + 50000)}>+ Rs 50,000</button>
        <button className="btn btn-sm" type="button" onClick={() => setCart((c) => Math.max(0, c - 50000))}>- Rs 50,000</button>
        <button className="btn btn-sm" type="button" onClick={clearCart}>Remove key</button>
      </div>
      <div className="row">
        <input className="field" style={{ flex: 1, minWidth: 200 }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Draft note (session storage)" aria-label="Draft note" />
        <button className="btn btn-sm" type="button" onClick={clearDraft}>Clear</button>
      </div>
      <Stats>
        <Stat label='localStorage["hookify-demo-cart"]' value={raw ?? "not set"} />
        <Stat label="value returned by the hook" value={cart} />
      </Stats>
    </Demo>
  );
}

/* ------------------------------------------------------------------- useUUID */
function IdCard({ label }: { label: string }) {
  const id = useUUID();
  return <Stat label={label} value={id} />;
}
function UseUuidDemo() {
  const [ticks, setTicks] = useState(0);
  const [mountKey, setMountKey] = useState(0);
  return (
    <Demo title="The id survives re-renders and changes on remount">
      <div className="row">
        <button className="btn" type="button" onClick={() => setTicks((t) => t + 1)}>Re-render ({ticks})</button>
        <button className="btn" type="button" onClick={() => setMountKey((k) => k + 1)}>Remount</button>
      </div>
      <Stats key={mountKey}>
        <IdCard label="instance A" />
        <IdCard label="instance B" />
      </Stats>
    </Demo>
  );
}

/* ----------------------------------------------------------- useNetworkStatus */
function UseNetworkStatusDemo() {
  const net = useNetworkStatus();
  return (
    <Demo title="Connectivity and connection quality" hint="Real toggles work (DevTools, Network, Offline, or turn Wi-Fi off). The buttons below fake the browser's online flag so you can try it here.">
      <p style={{ margin: 0, fontSize: 15 }}>
        <span className="dot" data-tone={net.online ? "ok" : "danger"} />
        <strong>{net.online ? "Online" : "Offline"}</strong>
      </p>
      <Stats>
        <Stat label="online" value={String(net.online)} />
        <Stat label="effectiveType" value={net.effectiveType ?? "not available"} />
        <Stat label="downlink (Mbps)" value={net.downlink ?? "not available"} />
        <Stat label="rtt (ms)" value={net.rtt ?? "not available"} />
        <Stat label="saveData" value={net.saveData === undefined ? "not available" : String(net.saveData)} />
      </Stats>
      <div className="row">
        <button className="btn" type="button" onClick={() => simulateOnline(false)}>Simulate offline</button>
        <button className="btn" type="button" onClick={() => simulateOnline(true)}>Simulate online</button>
        <button className="btn" type="button" onClick={() => simulateOnline(null)}>Use the real status</button>
      </div>
    </Demo>
  );
}

/* ================================================================== content */
export const FREE_HOOKS: HookDoc[] = [
  {
    slug: "useApi", name: "useApi", pkg: PKG, tier: "free",
    summary: "Fire API calls with loading state, normalised errors, bearer tokens, slugs and abort.",
    keywords: ["fetch", "http", "request", "ajax", "token", "bearer", "abort", "soixa", "rest"],
    when: [
      "You want one hook for every API call, with a single loading flag and a consistent error shape.",
      "You need path parameters (`/users/:id`), query params and a bearer token without hand-building URLs.",
      "You want to cancel the previous request when a new one starts (search-as-you-type).",
    ],
    minimal: `import { useApi } from "@usedevhooks/hooks";

function Customers() {
  const { trigger, loading, error } = useApi({ baseURL: "https://api.example.com" });

  const load = async () => {
    const { data, error } = await trigger<Customer[]>({ endpoint: "/customers" });
    if (error) return console.error(error.message);
    console.log(data);
  };

  return <button onClick={load}>{loading ? "Loading…" : "Load"}</button>;
}`,
    signature: `declare function useApi(options?: UseApiOptions): {
  trigger: <T = unknown>(params: TriggerParams) => Promise<ApiResult<T>>;
  loading: boolean;
  error: ApiError | null;
};

interface ApiResult<T = unknown> { data: T | null; error: ApiError | null }
interface ApiError { message: string; status?: number; data?: unknown; isNetworkError: boolean }
type TokenInput = string | null | undefined
  | (() => string | null | undefined | Promise<string | null | undefined>);`,
    demoTitle: "Calls a JSON API served by this site", Demo: UseApiDemo,
    api: [
      {
        title: "Hook options (useApi(options))",
        note: "These are defaults for every trigger call. Each can be overridden per call.",
        rows: [
          { name: "baseURL", type: "string", desc: "Prepended to relative endpoints." },
          { name: "token", type: "TokenInput", desc: "Bearer token, or a sync/async function that returns one. A non-empty value is sent as Authorization: Bearer <token>; null, undefined or an empty string sends no header." },
          { name: "headers", type: "Record<string, string>", desc: "Default headers merged into every request." },
        ],
      },
      {
        title: "trigger parameters",
        rows: [
          { name: "endpoint", type: "string", required: true, desc: "Request URL. Supports :key and {key} slug placeholders." },
          { name: "method", type: "string", default: '"get"', desc: "HTTP method." },
          { name: "payload", type: "unknown", desc: "Request body." },
          { name: "params", type: "Record<string, unknown>", desc: "Query string, e.g. { page: 2 } becomes ?page=2." },
          { name: "slugs", type: "Record<string, string | number>", desc: "Path parameters substituted into the endpoint (:id or {id}). Values are URL-encoded." },
          { name: "token", type: "TokenInput", desc: "Per-call override of the hook-level token. Pass null to send no Authorization header." },
          { name: "config", type: "SoixaRequestConfig", default: "{}", desc: "Extra @usedevhooks/soixa request config." },
          { name: "responseType", type: '"json" | "text" | "blob" | "arraybuffer" | "formdata" | "stream"', default: '"json"', desc: "How the response body is parsed." },
          { name: "abortPrevious", type: "boolean", default: "false", desc: "Cancel in-flight requests before firing this one." },
          { name: "throwOnError", type: "boolean", default: "false", desc: "Throw instead of returning { error }." },
        ],
      },
      {
        title: "Returns",
        rows: [
          { name: "trigger", type: "<T>(params) => Promise<ApiResult<T>>", desc: "Fire a request. Resolves to { data, error }; exactly one of them is null." },
          { name: "loading", type: "boolean", desc: "true while any request from this hook is in flight." },
          { name: "error", type: "ApiError | null", desc: "The last error: { message, status, data, isNetworkError }." },
        ],
      },
    ],
    examples: [
      {
        title: "Bearer token from your auth store",
        desc: "Pass a function so the token is read fresh on every call. Returning null skips the header.",
        code: `const { trigger } = useApi({
  baseURL: "https://api.example.com",
  token: () => localStorage.getItem("accessToken"),
});

const { data } = await trigger<{ outstanding: number }>({
  endpoint: "/customers/:id/ledger",
  slugs: { id: 42 },
  params: { year: 2026 },
});
// GET /customers/42/ledger?year=2026   (Authorization: Bearer …)
console.log(data?.outstanding); // 1250000`,
      },
      {
        title: "Search-as-you-type with abortPrevious",
        desc: "Only the latest request survives. Pair it with useDebounce so you also fire less often.",
        code: `const [q, setQ] = useState("");
const debounced = useDebounce(q, 300);
const { trigger, loading } = useApi({ baseURL: "/api" });
const [rows, setRows] = useState<Customer[]>([]);

useEffect(() => {
  if (!debounced) return;
  trigger<Customer[]>({ endpoint: "/customers", params: { q: debounced }, abortPrevious: true })
    .then(({ data }) => data && setRows(data));
}, [debounced]);`,
      },
      {
        title: "Throw instead of branching",
        desc: "With throwOnError the call rejects, which suits try/catch flows and form submits.",
        code: `try {
  await trigger({
    endpoint: "/invoices",
    method: "post",
    payload: { customerId: 42, amount: 1250000 }, // Rs 12,50,000
    throwOnError: true,
  });
} catch (e) {
  toast.error((e as ApiError).message);
}`,
      },
    ],
    gotchas: [
      "useApi is built on @usedevhooks/soixa, which is installed with it. A request is made with fetch, so it needs a browser, Node 18+ or React Native.",
      "trigger resolves { data: null, error } on failure unless you set throwOnError: true. Always check error before using data.",
      "loading is true while any request from this hook is pending, not just the latest one.",
      "Slug placeholders are URL-encoded for you. Do not encode them yourself or they will be double-encoded.",
      "A server that sends a non-JSON body with the default responseType gives a parse error; set responseType to \"text\" or \"blob\".",
    ],
    related: ["useSoixa", "soixa", "useDebounce"],
  },
  {
    slug: "useBrowserId", name: "useBrowserId", pkg: PKG, tier: "free",
    summary: "A stable anonymous id per browser, stored in a cookie, localStorage or sessionStorage. Also exports generateUUID.",
    keywords: ["id", "uuid", "visitor", "anonymous", "cookie", "analytics", "fingerprint", "generateUUID"],
    when: [
      "You need an anonymous visitor id for analytics or A/B bucketing that survives reloads.",
      "You want to choose whether the id is sent to the server (cookie) or stays in the browser (local/session).",
    ],
    minimal: `import { useBrowserId } from "@usedevhooks/hooks";

function Tracker() {
  const id = useBrowserId(); // cookie by default
  return <p>Visitor: {id ?? "…"}</p>;
}`,
    signature: `declare function useBrowserId(options?: UseBrowserIdOptions): string | null;
declare function generateUUID(): string;

type BrowserIdStorage = "cookie" | "local" | "session";
interface UseBrowserIdOptions { key?: string; storage?: BrowserIdStorage; expiryDays?: number }`,
    demoTitle: "Three ids, three backends", Demo: UseBrowserIdDemo,
    api: [
      {
        title: "Options (useBrowserId(options?))",
        rows: [
          { name: "key", type: "string", default: '"browserId"', desc: "Storage key, or cookie name." },
          { name: "storage", type: '"cookie" | "local" | "session"', default: '"cookie"', desc: "Where the id is persisted. cookie survives across tabs and is sent to the server; local survives reloads and stays in the browser; session is cleared when the tab closes." },
          { name: "expiryDays", type: "number", default: "365", desc: "Cookie lifetime in days. Only used when storage is \"cookie\"." },
        ],
      },
      { title: "Returns", rows: [{ name: "(return value)", type: "string | null", desc: "The persistent id. null on the server and before the first mount." }] },
      { title: "generateUUID()", rows: [{ name: "(return value)", type: "string", desc: "A UUID v4. Uses crypto.randomUUID when available and falls back to a Math.random implementation." }] },
    ],
    examples: [
      {
        title: "Attach the id to analytics events",
        desc: "Wait for a non-null id before sending, so server renders never report a blank visitor.",
        code: `const visitor = useBrowserId({ key: "visitorId", expiryDays: 30 });

useEffect(() => {
  if (!visitor) return;
  track("page_view", { visitor, path: location.pathname });
}, [visitor]);`,
      },
      {
        title: "Keep the id out of requests",
        desc: "localStorage ids are never sent to your server automatically.",
        code: `const id = useBrowserId({ storage: "local", key: "device" });`,
      },
      {
        title: "A per-tab id",
        desc: "sessionStorage resets when the tab closes, which suits wizard flows.",
        code: `const tabId = useBrowserId({ storage: "session", key: "checkoutTab" });`,
      },
    ],
    gotchas: [
      "The hook returns null during server rendering and on the first client render. Render a placeholder or skip work until it is a string.",
      "Cookies are subject to the visitor's consent rules. If you are covered by a cookie law, gate the hook or use the local option.",
      "Clearing site data creates a new id. Treat it as a hint, not an identity.",
      "Private windows may block storage; the id can then change on every visit.",
    ],
    related: ["useUUID", "useStorage"],
  },
  {
    slug: "useClip", name: "useClip", pkg: PKG, tier: "free",
    summary: "Copy text to the clipboard with a transient copied flag for button feedback.",
    keywords: ["clipboard", "copy", "paste", "share", "execCommand"],
    when: [
      "You have a Copy button and want the label to flip to Copied for a moment.",
      "You need a fallback for browsers or insecure pages without the async Clipboard API.",
    ],
    minimal: `import { useClip } from "@usedevhooks/hooks";

function CopyButton({ text }: { text: string }) {
  const { copy, copied } = useClip();
  return <button onClick={() => copy(text)}>{copied ? "Copied!" : "Copy"}</button>;
}`,
    signature: `declare function useClip(options?: UseClipOptions): UseClipReturn;

interface UseClipOptions { timeout?: number }
interface UseClipReturn {
  copy: (text: string) => Promise<boolean>;
  copied: boolean;
  value: string | null;
  error: Error | null;
  reset: () => void;
}`,
    demoTitle: "Copy, then paste into the box below", Demo: UseClipDemo,
    api: [
      { title: "Options", rows: [{ name: "timeout", type: "number", default: "2000", desc: "How long (ms) copied stays true after a successful copy." }] },
      {
        title: "Returns",
        rows: [
          { name: "copy", type: "(text: string) => Promise<boolean>", desc: "Copies the text. Resolves true on success." },
          { name: "copied", type: "boolean", desc: "true for timeout ms after a successful copy." },
          { name: "value", type: "string | null", desc: "The last copied value." },
          { name: "error", type: "Error | null", desc: "The last copy error." },
          { name: "reset", type: "() => void", desc: "Clears copied, value and error immediately." },
        ],
      },
    ],
    examples: [
      {
        title: "Copy an invoice number",
        desc: "Show confirmation inline and keep the button label stable for screen readers by using aria-live.",
        code: `const { copy, copied } = useClip({ timeout: 1500 });

<button onClick={() => copy("INV-2026-1042")} aria-live="polite">
  {copied ? "Copied" : "Copy invoice no."}
</button>`,
      },
      {
        title: "Copy the value of an input",
        desc: "Read from a ref at click time so you always copy what the user sees.",
        code: `const ref = useRef<HTMLInputElement>(null);
const { copy, copied } = useClip();

<input ref={ref} defaultValue="Rs 12,50,000" readOnly />
<button onClick={() => copy(ref.current!.value)}>{copied ? "Copied" : "Copy"}</button>`,
      },
      {
        title: "Handle a failed copy",
        desc: "copy resolves false instead of throwing. error holds the reason.",
        code: `const { copy, error } = useClip();
const ok = await copy(shareUrl);
if (!ok) showToast(error?.message ?? "Could not copy");`,
      },
    ],
    gotchas: [
      "The async Clipboard API needs a secure context (https or localhost) and usually a user gesture. Call copy from a click handler.",
      "Where the async API is missing, a hidden textarea and document.execCommand(\"copy\") is used instead.",
      "copied resets itself after timeout. Calling copy again restarts the timer.",
    ],
    related: ["useEventListener", "useStorage"],
  },
  {
    slug: "useDebounce", name: "useDebounce", pkg: PKG, tier: "free",
    summary: "Debounce a fast-changing value, with an optional leading-edge update.",
    keywords: ["delay", "throttle", "search", "typing", "input", "timer", "leading"],
    when: [
      "A value changes on every keystroke and you only want to react once the user pauses.",
      "You want the first change to apply instantly, then settle (leading edge).",
    ],
    minimal: `import { useDebounce } from "@usedevhooks/hooks";

const [text, setText] = useState("");
const debounced = useDebounce(text, 300);`,
    signature: `declare function useDebounce<T>(value: T, delay?: number, options?: UseDebounceOptions): T;

interface UseDebounceOptions { leading?: boolean }`,
    demoTitle: "Type fast and watch the two values drift apart", Demo: UseDebounceDemo,
    api: [
      {
        title: "Parameters",
        rows: [
          { name: "value", type: "T", required: true, desc: "The value to debounce." },
          { name: "delay", type: "number", default: "500", desc: "Debounce delay in milliseconds." },
          { name: "options.leading", type: "boolean", default: "false", desc: "Emit immediately on the first change, then debounce the rest." },
        ],
      },
      { title: "Returns", rows: [{ name: "(return value)", type: "T", desc: "The debounced value. It starts as the initial value." }] },
    ],
    examples: [
      {
        title: "Search box that calls the server once per pause",
        desc: "Run the effect on the debounced value, not the raw one.",
        code: `const [q, setQ] = useState("");
const debounced = useDebounce(q, 300);

useEffect(() => {
  if (debounced) fetchCustomers(debounced);
}, [debounced]);`,
      },
      {
        title: "Autosave a form draft",
        desc: "Save two seconds after the last edit rather than on every keystroke.",
        code: `const draft = useDebounce(form, 2000);
useEffect(() => { saveDraft(draft); }, [draft]);`,
      },
      {
        title: "Leading edge for instant feedback",
        desc: "The first change applies immediately, which makes a filter feel responsive.",
        code: `const slider = useDebounce(price, 400, { leading: true });
// price range, e.g. Rs 25,000 to Rs 12,50,000`,
      },
    ],
    gotchas: [
      "Objects and arrays are compared by identity, so a new object on every render resets the timer. Memoize them or debounce a primitive such as a string.",
      "The timer is cleared on unmount, so no state update happens after the component is gone.",
      "Debouncing delays the value, not the work. If the work is expensive, also guard it with abortPrevious or similar.",
    ],
    related: ["useApi", "useEventListener"],
  },
  {
    slug: "useEventListener", name: "useEventListener", pkg: PKG, tier: "free",
    summary: "Attach an event listener to window, document or an element, always with the latest handler.",
    keywords: ["event", "listener", "keydown", "click", "resize", "scroll", "window", "document", "ref"],
    when: [
      "You need a window, document or element listener that cleans up on unmount.",
      "Your handler reads fresh state and you do not want to re-attach the listener on every render.",
    ],
    minimal: `import { useEventListener } from "@usedevhooks/hooks";

useEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDialog();
});`,
    signature: `declare function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  target?: React.RefObject<EventTarget> | EventTarget,
  options?: boolean | AddEventListenerOptions,
  stopPropagation?: boolean,
): void;

type EventTarget = Window | Document | HTMLElement | null;`,
    demoTitle: "A window listener and a scoped listener", Demo: UseEventListenerDemo,
    api: [
      {
        title: "Parameters",
        rows: [
          { name: "eventName", type: "keyof WindowEventMap", required: true, desc: "Event name, e.g. \"click\" or \"keydown\"." },
          { name: "handler", type: "(event) => void", required: true, desc: "Called for each event. The latest handler is always used without re-attaching." },
          { name: "target", type: "RefObject<EventTarget> | EventTarget", default: "window", desc: "Window, document, an element, or a ref to one." },
          { name: "options", type: "boolean | AddEventListenerOptions", desc: "Passed to addEventListener (capture, passive, once…)." },
          { name: "stopPropagation", type: "boolean", default: "false", desc: "Call event.stopPropagation() before the handler, so ancestors and window do not also fire." },
        ],
      },
      { title: "Returns", rows: [{ name: "(return value)", type: "void", desc: "Nothing. The listener is removed on unmount." }] },
    ],
    examples: [
      {
        title: "Close a modal with Escape",
        desc: "A global listener is enough for a single dialog.",
        code: `useEventListener("keydown", (e) => {
  if (e.key === "Escape") setOpen(false);
});`,
      },
      {
        title: "Scope a listener to an element",
        desc: "Pass a ref as the target; the listener attaches once the element exists.",
        code: `const panelRef = useRef<HTMLDivElement>(null);
useEventListener("click", () => setClicks((c) => c + 1), panelRef);`,
      },
      {
        title: "Same shortcut globally and in a panel",
        desc: "Use stopPropagation on the scoped one so the global handler does not also run.",
        code: `useEventListener("keydown", openGlobalSearch);                  // window
useEventListener("keydown", openPanelSearch, panelRef, undefined, true); // scoped, stops bubbling`,
      },
    ],
    gotchas: [
      "Pass undefined for options when you only need the fifth argument, stopPropagation.",
      "A ref target is read when the hook runs after mount. A ref whose element mounts later may need a re-render before the listener attaches.",
      "stopPropagation only affects listeners that run later in the bubbling path. Capture-phase listeners above still fire first.",
      "Nothing is attached on the server; the hook is safe to render during SSR.",
    ],
    related: ["useMediaQuery", "useClip"],
  },
  {
    slug: "useMediaQuery", name: "useMediaQuery", pkg: PKG, tier: "free",
    summary: "Reactively match a CSS media query string.",
    keywords: ["responsive", "breakpoint", "mobile", "dark mode", "prefers", "matchMedia", "css"],
    when: [
      "A component needs to render differently at a breakpoint, not just style differently.",
      "You want to follow user preferences such as dark mode or reduced motion.",
    ],
    minimal: `import { useMediaQuery } from "@usedevhooks/hooks";

const isMobile = useMediaQuery("(max-width: 768px)");`,
    signature: `declare function useMediaQuery(query: string): boolean;`,
    demoTitle: "Live matches for common queries", Demo: UseMediaQueryDemo,
    api: [
      { title: "Parameters", rows: [{ name: "query", type: "string", required: true, desc: "Any CSS media query, for example \"(min-width: 1024px)\"." }] },
      { title: "Returns", rows: [{ name: "(return value)", type: "boolean", desc: "true while the query matches. Updates when the result changes." }] },
    ],
    examples: [
      {
        title: "Swap a table for cards on phones",
        desc: "Render different markup, not just different CSS.",
        code: `const compact = useMediaQuery("(max-width: 640px)");
return compact ? <OrderCards orders={orders} /> : <OrderTable orders={orders} />;`,
      },
      {
        title: "Respect reduced motion",
        desc: "Skip animations for people who asked the OS to reduce them.",
        code: `const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
const duration = reduce ? 0 : 200;`,
      },
      {
        title: "Follow the OS colour scheme",
        desc: "Use it for the default theme before the user picks one.",
        code: `const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
const theme = saved ?? (prefersDark ? "dark" : "light");`,
      },
    ],
    gotchas: [
      "The server cannot know the query result, so the first server render uses its own default. Expect a small flip after hydration, or avoid layout-critical decisions in JS.",
      "Pass a stable string. A query built on every render is fine, but an invalid query never matches.",
      "Prefer CSS for purely visual changes; use the hook when the component tree itself changes.",
    ],
    related: ["useEventListener", "useResizeObserver"],
  },
  {
    slug: "useStorage", name: "useStorage", pkg: PKG, tier: "free",
    summary: "Read and write localStorage or sessionStorage with JSON, typing and cross-tab sync.",
    keywords: ["localStorage", "sessionStorage", "persist", "settings", "preferences", "cache", "sync", "tab"],
    when: [
      "You want useState that survives reloads, with a single line.",
      "You need two tabs of your app to stay in step.",
    ],
    minimal: `import { useStorage } from "@usedevhooks/hooks";

const [theme, setTheme, clearTheme] = useStorage("local", "theme", "light");`,
    signature: `declare function useStorage<T>(
  storageType: "local" | "session",
  key: string,
  initialValue: T,
  options?: UseStorageOptions<T>,
): [T, (value: T | ((prev: T) => T)) => void, () => void];

interface UseStorageOptions<T> {
  serialize?: (value: T) => string;
  deserialize?: (raw: string) => T;
  sync?: boolean;
}`,
    demoTitle: "A persisted amount and a session draft", Demo: UseStorageDemo,
    api: [
      {
        title: "Parameters",
        rows: [
          { name: "storageType", type: '"local" | "session"', required: true, desc: "Which storage to use." },
          { name: "key", type: "string", required: true, desc: "Storage key." },
          { name: "initialValue", type: "T", required: true, desc: "Fallback used when the key is missing or cannot be parsed." },
          { name: "options.serialize", type: "(value: T) => string", default: "JSON.stringify", desc: "Custom serialiser." },
          { name: "options.deserialize", type: "(raw: string) => T", default: "JSON.parse", desc: "Custom deserialiser." },
          { name: "options.sync", type: "boolean", default: "true", desc: "Keep other tabs in sync through storage events." },
        ],
      },
      {
        title: "Returns: [value, setValue, removeValue]",
        rows: [
          { name: "[0] value", type: "T", desc: "The current value." },
          { name: "[1] setValue", type: "(value: T | ((prev: T) => T)) => void", desc: "Set the value; also accepts an updater function like setState." },
          { name: "[2] removeValue", type: "() => void", desc: "Remove the key and reset to initialValue." },
        ],
      },
    ],
    examples: [
      {
        title: "Remember a filter",
        desc: "Typed state that persists across reloads.",
        code: `const [filters, setFilters] = useStorage<{ status: string; min: number }>(
  "local", "order-filters", { status: "open", min: 100000 }, // Rs 1,00,000
);`,
      },
      {
        title: "Per-tab wizard progress",
        desc: "Session storage clears when the tab closes.",
        code: `const [step, setStep] = useStorage("session", "onboarding-step", 1);`,
      },
      {
        title: "Store dates safely",
        desc: "JSON turns a Date into a string. Provide a deserialiser to get a Date back.",
        code: `const [since, setSince] = useStorage<Date>("local", "since", new Date(), {
  serialize: (d) => d.toISOString(),
  deserialize: (s) => new Date(s),
});`,
      },
    ],
    gotchas: [
      "Storage is per origin and limited to a few MB. Do not store large lists or secrets (tokens are better in httpOnly cookies).",
      "Values must survive serialisation. Functions, Maps and Dates need a custom serialize/deserialize.",
      "Storage can throw or be disabled (private mode, blocked cookies). The hook falls back to initialValue.",
      "Cross-tab sync uses the browser's storage event, which only fires in other tabs, not the one that wrote.",
      "On the server the hook returns initialValue, so keep it deterministic to avoid hydration mismatches.",
    ],
    related: ["useBrowserId", "useNetworkStatus"],
  },
  {
    slug: "useUUID", name: "useUUID", pkg: PKG, tier: "free",
    summary: "A stable UUID v4 for the lifetime of a component instance.",
    keywords: ["id", "uuid", "unique", "key", "aria", "label", "htmlFor"],
    when: [
      "You need a unique id for an element, such as linking a label and an input.",
      "You want an id that does not change on re-render but is new for each instance.",
    ],
    minimal: `import { useUUID } from "@usedevhooks/hooks";

const id = useUUID();
<><label htmlFor={id}>Name</label><input id={id} /></>`,
    signature: `declare function useUUID(): string;`,
    demoTitle: "Stable across renders, new on remount", Demo: UseUuidDemo,
    api: [
      { title: "Parameters", rows: [{ name: "(none)", type: "—", desc: "This hook takes no arguments." }] },
      { title: "Returns", rows: [{ name: "(return value)", type: "string", desc: "A UUID v4 that stays the same across re-renders of that instance." }] },
    ],
    examples: [
      {
        title: "Associate a label with an input",
        desc: "Each field instance gets its own id, so two on one page never collide.",
        code: `function Field({ label }: { label: string }) {
  const id = useUUID();
  return (<><label htmlFor={id}>{label}</label><input id={id} /></>);
}`,
      },
      {
        title: "Describe an input with helper text",
        desc: "Combine ids for aria-describedby.",
        code: `const hint = useUUID();
<input aria-describedby={hint} />
<p id={hint}>Enter the amount in Rs, e.g. 12,50,000</p>`,
      },
    ],
    gotchas: [
      "Each mounted instance gets a different id. Do not use it as a persistent record id; it is gone when the component unmounts.",
      "If the id is generated on the server and again on the client, markup can mismatch during hydration. Prefer client-only rendering for such elements, or React's built-in useId when you need SSR-stable ids.",
      "For a visitor-level id that persists, use useBrowserId.",
    ],
    related: ["useBrowserId"],
  },
  {
    slug: "useNetworkStatus", name: "useNetworkStatus", pkg: PKG, tier: "free",
    summary: "Track online/offline and, where supported, connection quality.",
    keywords: ["offline", "online", "connection", "network", "navigator", "bandwidth", "downlink", "saveData"],
    when: [
      "You want to show an offline banner or disable actions that need a connection.",
      "You want to adapt to slow connections or data-saver mode where the browser reports it.",
    ],
    minimal: `import { useNetworkStatus } from "@usedevhooks/hooks";

const { online, effectiveType } = useNetworkStatus();
if (!online) return <Banner>You are offline</Banner>;`,
    signature: `declare function useNetworkStatus(): NetworkStatus;

interface NetworkStatus {
  online: boolean;
  downlink?: number;
  effectiveType?: string;
  rtt?: number;
  saveData?: boolean;
}`,
    demoTitle: "Toggle offline to see it react", Demo: UseNetworkStatusDemo,
    api: [
      { title: "Parameters", rows: [{ name: "(none)", type: "—", desc: "This hook takes no arguments." }] },
      {
        title: "Returns (NetworkStatus)",
        rows: [
          { name: "online", type: "boolean", desc: "true when the browser reports an active connection." },
          { name: "downlink", type: "number | undefined", desc: "Estimated downlink in megabits per second, when available." },
          { name: "effectiveType", type: "string | undefined", desc: "Effective connection type such as \"4g\" or \"3g\", when available." },
          { name: "rtt", type: "number | undefined", desc: "Estimated round-trip time in milliseconds, when available." },
          { name: "saveData", type: "boolean | undefined", desc: "true if the user asked for reduced data usage, when available." },
        ],
      },
    ],
    examples: [
      {
        title: "Offline banner",
        desc: "Show a notice and keep the rest of the page usable.",
        code: `const { online } = useNetworkStatus();
return online ? null : <div role="status">You are offline. Changes will sync later.</div>;`,
      },
      {
        title: "Lighter images on slow links",
        desc: "Quality fields are optional. Treat missing values as unknown.",
        code: `const { effectiveType, saveData } = useNetworkStatus();
const lowData = saveData || effectiveType === "2g" || effectiveType === "slow-2g";
const src = lowData ? product.thumb : product.full;`,
      },
      {
        title: "Disable submit when offline",
        desc: "Give the reason, not just a greyed-out button.",
        code: `<button disabled={!online} title={online ? undefined : "Reconnect to place the order"}>
  Place order (Rs 12,50,000)
</button>`,
      },
    ],
    gotchas: [
      "online comes from the browser's flag. It means there is a network interface, not that your server is reachable. Handle failed requests as well.",
      "downlink, effectiveType, rtt and saveData come from the Network Information API, which is not available in every browser (for example Safari and Firefox). They are undefined there.",
      "On the server the hook assumes online: true, so content is not hidden during hydration.",
      "In DevTools, Network, Offline flips the flag. The demo above fakes it by overriding navigator.onLine.",
    ],
    related: ["useOfflineQueue", "useApi"],
  },
];
