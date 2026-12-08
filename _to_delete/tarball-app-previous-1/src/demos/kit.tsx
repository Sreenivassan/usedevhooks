import { useCallback, useState, type ReactNode } from "react";

const IN = new Intl.NumberFormat("en-IN");
/** Indian grouping, Rs: fmtRs(1250000) -> "Rs 12,50,000" */
export const fmtRs = (n: number) => `Rs ${IN.format(n)}`;

export function Demo({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <div className="demo">
      <div className="demo-h">
        <span className="live-dot" aria-hidden="true" />
        <strong style={{ color: "var(--ink)", fontWeight: 600 }}>Live</strong>
        <span>{title}</span>
      </div>
      <div className="demo-b">
        {children}
        {hint && <p style={{ margin: 0, color: "var(--ink2)", fontSize: 13 }}>{hint}</p>}
      </div>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd className="num">{value}</dd>
    </div>
  );
}

export function Stats({ children }: { children: ReactNode }) {
  return <dl className="stats" style={{ margin: 0 }}>{children}</dl>;
}

/** Newest-first log for demos. */
export function useLog(max = 30) {
  const [lines, setLines] = useState<string[]>([]);
  const push = useCallback((line: string) => {
    const t = new Date().toLocaleTimeString("en-IN", { hour12: false });
    setLines((l) => [`${t}  ${line}`, ...l].slice(0, max));
  }, [max]);
  const clear = useCallback(() => setLines([]), []);
  return { lines, push, clear };
}

export function Log({ lines, label = "Event log" }: { lines: string[]; label?: string }) {
  return (
    <div className="logbox" role="log" aria-live="polite" aria-label={label}>
      {lines.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  );
}

/**
 * Pretend the browser went offline/online. Real toggles (DevTools -> Network -> Offline,
 * or turning Wi-Fi off) work too; this just makes the demos usable without leaving the page.
 */
export function simulateOnline(online: boolean | null) {
  const nav = navigator as unknown as { onLine?: boolean };
  if (online === null) {
    delete nav.onLine;
    window.dispatchEvent(new Event(navigator.onLine ? "online" : "offline"));
    return;
  }
  Object.defineProperty(navigator, "onLine", { configurable: true, get: () => online });
  window.dispatchEvent(new Event(online ? "online" : "offline"));
}
