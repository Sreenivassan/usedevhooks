import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CodeBlock } from "./CodeBlock";
import { Inline } from "./Inline";
import { TierBadge } from "./Badges";
import { installFor } from "./install";
import { Stage } from "./Stage";
import { hrefOf } from "../content";
import type { HookDoc } from "../types";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Side drawer with the signature, usage, live demo and install for one entry. Escape, the scrim and Close all dismiss it. */
export function Drawer({ doc, onClose }: { doc: HookDoc; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const inst = installFor(doc);
  const Demo = doc.Demo;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; opener?.focus?.(); };
  }, [doc.slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0]; const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="drawer-wrap">
      <div className="drawer-scrim" onClick={onClose} aria-hidden="true" />
      <div ref={ref} className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header className="drawer-h">
          <div style={{ minWidth: 0 }}>
            <div className="row" style={{ gap: 8, marginBottom: 4 }}>
              <TierBadge tier={doc.tier} />
              <span className="code-inline">{doc.pkg}</span>
              {doc.category && <span className="count">{doc.category}</span>}
            </div>
            <h2 id="drawer-title" style={{ font: "700 18px/24px var(--mono)", margin: 0, overflowWrap: "anywhere" }}>{doc.name}</h2>
          </div>
          <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label={`Close ${doc.name} details`}>Close</button>
        </header>
        <div className="drawer-b">
          <p style={{ margin: 0, color: "var(--ink2)", fontSize: 14, lineHeight: "22px" }}><Inline text={doc.summary} /></p>
          <section aria-labelledby="dr-sig"><h3 id="dr-sig" className="dr-h">Signature</h3><CodeBlock code={doc.signature} title="Type signature" /></section>
          <section aria-labelledby="dr-use"><h3 id="dr-use" className="dr-h">Usage</h3><CodeBlock code={doc.minimal} title="TypeScript (TSX)" /></section>
          <section aria-labelledby="dr-demo"><h3 id="dr-demo" className="dr-h">Live demo</h3><Stage doc={doc}><Demo /></Stage></section>
          <section aria-labelledby="dr-inst">
            <h3 id="dr-inst" className="dr-h">Install</h3>
            <CodeBlock code={inst.code} lang={inst.lang} title={inst.lang === "json" ? "package.json" : "terminal"} />
            {inst.note && <p style={{ color: "var(--ink2)", margin: 0 }}>{inst.note}</p>}
          </section>
          <Link to={hrefOf(doc)} className="btn btn-primary" style={{ justifySelf: "start" }}>Open full page</Link>
        </div>
      </div>
    </div>
  );
}
