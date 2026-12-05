import { useState } from "react";
import { soixa, useSoixa, type SoixaError } from "@usedevhooks/soixa";
import type { HookDoc } from "../types";
import { Demo, Log, Stat, Stats, useLog } from "../demos/kit";

const API = `${import.meta.env.BASE_URL}demo-api`;
const PKG = "@usedevhooks/soixa";

const describe = (e: unknown) => {
  const err = e as SoixaError;
  return `${err.code ?? "error"}${err.response ? ` (HTTP ${err.response.status})` : ""}${soixa.isCancel(err) ? " [cancelled]" : ""}`;
};

/* -------------------------------------------------------------------- soixa */
function SoixaDemo() {
  const { lines, push, clear } = useLog();

  const run = async (label: string, fn: () => Promise<{ status: number; data: unknown; headers: Record<string, string> }>) => {
    try {
      const res = await fn();
      push(`${label} -> ${res.status} ${(res.headers["content-type"] ?? "").split(";")[0]}`);
    } catch (e) {
      push(`${label} -> ${describe(e)}`);
    }
  };

  return (
    <Demo title="The framework-agnostic client, no React involved" hint="Each button is one soixa call. Errors are thrown as typed SoixaError objects with a code.">
      <div className="row">
        <button className="btn" type="button" onClick={() => run("GET users.json", () => soixa.get("users.json", { baseURL: API, params: { page: 1 } }))}>GET 200</button>
        <button className="btn" type="button" onClick={() => run("GET users/99.json", () => soixa.get("users/99.json", { baseURL: API }))}>GET missing</button>
        <button className="btn" type="button" onClick={() => run("GET timeout 1ms", () => soixa.get("users.json", { baseURL: API, timeout: 1 }))}>Timeout</button>
        <button
          className="btn" type="button"
          onClick={() => {
            const ctl = new AbortController();
            const p = run("GET with AbortSignal", () => soixa.get("users.json", { baseURL: API, signal: ctl.signal }));
            ctl.abort();
            return p;
          }}
        >Cancel</button>
        <button className="btn btn-sm" type="button" onClick={clear}>Clear</button>
      </div>
      <Log lines={lines} label="Request log" />
    </Demo>
  );
}

/* ---------------------------------------------------------------- useSoixa */
function UseSoixaDemo() {
  const api = useSoixa({ baseURL: API });
  const { lines, push } = useLog();
  const [count, setCount] = useState<number | null>(null);

  const load = async () => {
    try {
      const res = await api.get<{ total: number }>("users.json");
      setCount(res.data.total);
      push(`loaded ${res.data.total} customers`);
    } catch (e) {
      push(`failed: ${describe(e)}`);
    }
  };
  const startThenAbort = async () => {
    const p = api.get("users.json").catch((e) => push(`aborted request: ${describe(e)}`));
    api.abort();
    await p;
  };
  const missing = async () => {
    try { await api.get("users/99.json"); } catch (e) { push(`failed: ${describe(e)}`); }
  };

  return (
    <Demo title="loading and error state around soixa" hint="Cancelled requests do not set error; real failures do.">
      <div className="row">
        <button className="btn" type="button" onClick={load}>Load customers</button>
        <button className="btn" type="button" onClick={missing}>Request a missing file</button>
        <button className="btn" type="button" onClick={startThenAbort}>Start then abort()</button>
      </div>
      <Stats>
        <Stat label="loading" value={String(api.loading)} />
        <Stat label="error.code" value={api.error?.code ?? "null"} />
        <Stat label="customers" value={count ?? "not loaded"} />
      </Stats>
      <Log lines={lines} />
    </Demo>
  );
}

/* ================================================================== content */
export const SOIXA_HOOKS: HookDoc[] = [
  {
    slug: "soixa", name: "soixa", pkg: PKG, tier: "free",
    summary: "A small promise-based HTTP client built on fetch: baseURL, params, JSON, timeouts, cancellation, typed errors. Works without React.",
    keywords: ["http", "fetch", "client", "axios", "request", "soixaRequest", "timeout", "abort", "node", "react native"],
    when: [
      "You want an axios-like API on top of fetch with no runtime dependencies.",
      "You need the same client in the browser, Node 18+ and React Native.",
      "You want typed errors with a stable code instead of parsing messages.",
    ],
    minimal: `import { soixa } from "@usedevhooks/soixa";

const res = await soixa.get("/customers", {
  baseURL: "https://api.example.com",
  params: { page: 2, tags: ["a", "b"] }, // ?page=2&tags=a&tags=b
});
console.log(res.status, res.data);`,
    signature: `declare const soixa: SoixaInstance;
declare function soixaRequest<T = unknown>(config: SoixaRequestConfig): Promise<SoixaResponse<T>>;

interface SoixaInstance {
  <T = unknown>(config: SoixaRequestConfig): Promise<SoixaResponse<T>>;
  request: <T = unknown>(config: SoixaRequestConfig) => Promise<SoixaResponse<T>>;
  get / delete / head / options: <T>(url: string, config?) => Promise<SoixaResponse<T>>;
  post / put / patch: <T>(url: string, data?: unknown, config?) => Promise<SoixaResponse<T>>;
  isCancel: (err: unknown) => boolean;
}
interface SoixaResponse<T = unknown> {
  data: T; status: number; statusText: string;
  headers: Record<string, string>; config: SoixaRequestConfig;
}
interface SoixaError<T = unknown> extends Error {
  config: SoixaRequestConfig; code?: string; response?: SoixaResponse<T>;
  isSoixaError: true; isCancel?: boolean;
}`,
    demoTitle: "Success, 404, timeout and cancel", Demo: SoixaDemo,
    api: [
      {
        title: "Request config (SoixaRequestConfig)",
        rows: [
          { name: "url", type: "string", default: '""', desc: "Request URL, absolute or relative to baseURL." },
          { name: "method", type: "SoixaMethod", default: '"get"', desc: "HTTP method, case-insensitive." },
          { name: "baseURL", type: "string", desc: "Prepended to relative URLs." },
          { name: "headers", type: "Record<string, string>", default: "{}", desc: "Request headers." },
          { name: "params", type: "Record<string, unknown>", desc: "Serialised to a query string. Arrays repeat the key." },
          { name: "data", type: "unknown", desc: "Request body. Objects are JSON.stringify-ed; FormData, Blob, ArrayBuffer and string are sent as they are." },
          { name: "responseType", type: '"json" | "text" | "blob" | "arraybuffer" | "formdata" | "stream"', default: '"json"', desc: "How the response body is read." },
          { name: "signal", type: "AbortSignal", desc: "Cancel the request." },
          { name: "timeout", type: "number", desc: "Abort after this many milliseconds." },
          { name: "withCredentials", type: "boolean", desc: "Send cookies (credentials: \"include\")." },
        ],
      },
      {
        title: "Response (SoixaResponse<T>)",
        rows: [
          { name: "data", type: "T", desc: "The parsed body." },
          { name: "status", type: "number", desc: "HTTP status code." },
          { name: "statusText", type: "string", desc: "HTTP status text." },
          { name: "headers", type: "Record<string, string>", desc: "Response headers." },
          { name: "config", type: "SoixaRequestConfig", desc: "The config that produced the response." },
        ],
      },
      {
        title: "Errors (SoixaError)",
        note: "Non-2xx responses, network failures, timeouts and cancellations all throw. err.code is one of ERR_BAD_STATUS_<n>, ECONNABORTED (timeout), ERR_CANCELED (aborted) or ERR_NETWORK.",
        rows: [
          { name: "code", type: "string | undefined", desc: "Stable error code, see the note." },
          { name: "response", type: "SoixaResponse | undefined", desc: "The response, when the server answered." },
          { name: "config", type: "SoixaRequestConfig", desc: "The request config." },
          { name: "isSoixaError", type: "true", desc: "Type guard for catch blocks." },
          { name: "isCancel", type: "boolean | undefined", desc: "true when the request was cancelled. Also available as soixa.isCancel(err)." },
        ],
      },
    ],
    examples: [
      {
        title: "Create an invoice",
        desc: "Objects are sent as JSON and Content-Type is set for you.",
        code: `const res = await soixa.post<{ id: number }>("/invoices", {
  customer: "Kovai Textiles",
  amount: 1250000, // Rs 12,50,000
}, { baseURL: "https://api.example.com", headers: { Authorization: \`Bearer \${token}\` } });`,
      },
      {
        title: "Handle every failure kind",
        desc: "Branch on code, not on message text.",
        code: `try {
  await soixa.get("/customers", { timeout: 5000 });
} catch (err) {
  const e = err as SoixaError;
  if (soixa.isCancel(e)) return;                 // aborted: ignore
  if (e.code === "ECONNABORTED") retryLater();   // timed out
  else if (e.response?.status === 401) signOut();
  else showToast(e.message);
}`,
      },
      {
        title: "Cancel from outside",
        desc: "Pass an AbortSignal, for example from useEffect cleanup.",
        code: `useEffect(() => {
  const ctl = new AbortController();
  soixa.get("/customers", { signal: ctl.signal }).then(setRows).catch(() => {});
  return () => ctl.abort();
}, []);`,
      },
    ],
    gotchas: [
      "soixa throws on non-2xx, unlike fetch. Wrap calls in try/catch.",
      "On React Native the \"stream\" and \"formdata\" response types are unsupported because RN's fetch does not expose a readable body or Response.formData().",
      "It needs fetch. Node 18+ and all current browsers have it; older runtimes need a polyfill.",
      "baseURL is ignored when the URL is already absolute (starts with http:// or https://).",
      "react is an optional peer dependency. It is only needed for useSoixa.",
    ],
    related: ["useSoixa", "useApi"],
  },
  {
    slug: "useSoixa", name: "useSoixa", pkg: PKG, tier: "free",
    summary: "A React wrapper around soixa that tracks loading and error and can abort everything in flight.",
    keywords: ["http", "fetch", "loading", "error", "abort", "cancel", "client", "request"],
    when: [
      "You want soixa with loading and error state tied to a component.",
      "You want to cancel all of a component's requests with one call.",
    ],
    minimal: `import { useSoixa } from "@usedevhooks/soixa";

const api = useSoixa({ baseURL: "https://api.example.com" });
const res = await api.get("/customers");`,
    signature: `declare function useSoixa(defaults?: SoixaRequestConfig): UseSoixaReturn;

interface UseSoixaReturn {
  request: <T>(config: SoixaRequestConfig) => Promise<SoixaResponse<T>>;
  get / delete / head / options: SoixaShortcut;
  post / put / patch: SoixaShortcutWithData;
  abort: () => void;
  loading: boolean;
  error: SoixaError | null;
}`,
    demoTitle: "Loading, error and abort in one component", Demo: UseSoixaDemo,
    api: [
      { title: "Parameters", rows: [{ name: "defaults", type: "SoixaRequestConfig", desc: "Per-instance defaults, for example baseURL or headers, merged into every request." }] },
      {
        title: "Returns",
        rows: [
          { name: "request", type: "(config) => Promise<SoixaResponse<T>>", desc: "Full-config request." },
          { name: "get / delete / head / options", type: "(url, config?) => Promise<SoixaResponse<T>>", desc: "Method shortcuts." },
          { name: "post / put / patch", type: "(url, data?, config?) => Promise<SoixaResponse<T>>", desc: "Shortcuts that take a body." },
          { name: "abort", type: "() => void", desc: "Cancel every in-flight request started by this hook." },
          { name: "loading", type: "boolean", desc: "true while any request is pending." },
          { name: "error", type: "SoixaError | null", desc: "The last non-cancel error." },
        ],
      },
    ],
    examples: [
      {
        title: "A load button with spinner",
        desc: "loading covers all calls made through this hook instance.",
        code: `const api = useSoixa({ baseURL: "/api" });
<button disabled={api.loading} onClick={() => api.get("/reports")}>
  {api.loading ? "Loading…" : "Load report"}
</button>`,
      },
      {
        title: "Cancel on unmount",
        desc: "Call abort in the effect cleanup to avoid state updates after unmount.",
        code: `useEffect(() => {
  api.get("/customers").then((r) => setRows(r.data)).catch(() => {});
  return () => api.abort();
}, []);`,
      },
      {
        title: "Show the last failure",
        desc: "Cancellations never set error, so the message is always a real failure.",
        code: `{api.error && <p role="alert">Request failed: {api.error.code}</p>}`,
      },
    ],
    gotchas: [
      "Like the bare client, the methods throw on failure. error is also set, but you still need try/catch to avoid unhandled rejections.",
      "Aborting rejects the pending promises with a cancel error. Catch them or they surface as unhandled rejections.",
      "For the { data, error } result style with slugs and tokens, use useApi instead.",
    ],
    related: ["soixa", "useApi"],
  },
];
