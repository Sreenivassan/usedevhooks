import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Drawer } from "../components/Drawer";
import { Inline } from "../components/Inline";
import { TierBadge } from "../components/Badges";
import { COMPONENTS, HOOKS } from "../content";
import type { HookDoc } from "../types";

const uniq = (xs: string[]) => [...new Set(xs)];

/** Card grid for hooks or components. Filters and the open drawer live in the URL (?pkg=&cat=&q=&open=) so every view can be linked. */
export default function Catalog({ kind }: { kind: "hook" | "component" }) {
  const all: HookDoc[] = kind === "hook" ? HOOKS : COMPONENTS;
  const noun = kind === "hook" ? "hooks" : "components";
  const [params, setParams] = useSearchParams();
  const pkg = params.get("pkg") ?? "";
  const cat = params.get("cat") ?? "";
  const q = params.get("q") ?? "";
  const open = params.get("open") ?? "";

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) { if (v) next.set(k, v); else next.delete(k); }
    setParams(next, { replace: true });
  };

  const pkgs = useMemo(() => uniq(all.map((h) => h.pkg)), [all]);
  const cats = useMemo(() => uniq(all.map((h) => h.category ?? "Other")).sort(), [all]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return all.filter((h) =>
      (!pkg || h.pkg === pkg) && (!cat || h.category === cat) &&
      (!t || h.name.toLowerCase().includes(t) || h.summary.toLowerCase().includes(t) || h.keywords.some((k) => k.toLowerCase().includes(t))));
  }, [all, pkg, cat, q]);
  const openDoc = open ? all.find((h) => h.slug === open) : undefined;
  const filtered = Boolean(pkg || cat || q);

  const chip = (label: string, active: boolean, onClick: () => void, key = label) => (
    <button key={key} type="button" className="chip" aria-pressed={active} onClick={onClick}>{label}</button>
  );

  return (
    <article className="doc wide" aria-labelledby="page-title">
      <header className="doc-h" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <h1 id="page-title" tabIndex={-1}>{kind === "hook" ? "Hooks" : "Components"}</h1>
        <p className="lead" style={{ margin: 0 }}>
          {kind === "hook"
            ? "Every hook in the free and Pro packages. Pick one to see its signature, a live demo and the install snippet."
            : "Every component in @usedevhooks/ui and @usedevhooks/ui-pro. Pick one to see its signature, a live demo and the install snippet."}
        </p>
      </header>

      <div className="catalog-bar">
        <label className="search-box" style={{ maxWidth: 360, flex: "1 1 220px" }}>
          <span className="sr-only">Filter {noun}</span>
          <input type="search" placeholder={`Filter ${noun}`} value={q} onChange={(e) => set({ q: e.target.value })} style={{ flex: 1, minWidth: 0, background: "none", border: 0, outline: "none", color: "var(--ink)", font: "inherit", height: "100%" }} />
        </label>
        <p className="num" role="status" aria-live="polite" style={{ margin: 0, color: "var(--ink2)" }}>{shown.length} of {all.length} {noun}</p>
        {filtered && <button type="button" className="btn btn-sm" onClick={() => setParams(new URLSearchParams(open ? { open } : {}), { replace: true })}>Clear filters</button>}
      </div>

      <div className="chips" role="group" aria-label="Filter by package">
        {chip("All packages", !pkg, () => set({ pkg: "" }))}
        {pkgs.map((p) => chip(p.replace("@usedevhooks/", ""), pkg === p, () => set({ pkg: pkg === p ? "" : p }), p))}
      </div>
      <div className="chips" role="group" aria-label="Filter by category">
        {chip("All categories", !cat, () => set({ cat: "" }))}
        {cats.map((c) => chip(c, cat === c, () => set({ cat: cat === c ? "" : c }), c))}
      </div>

      {shown.length === 0 ? (
        <div className="panel panel-b" style={{ color: "var(--ink2)" }}>No {noun} match these filters. <button type="button" className="btn btn-sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Clear filters</button></div>
      ) : (
        <ul className="grid-cards">
          {shown.map((h) => (
            <li key={h.slug}>
              <button type="button" className="card cardbtn" onClick={() => set({ open: h.slug })} aria-haspopup="dialog">
                <span className="row" style={{ justifyContent: "space-between", gap: 8 }}>
                  <strong style={{ fontFamily: "var(--mono)", fontSize: 13, overflowWrap: "anywhere" }}>{h.name}</strong>
                  <TierBadge tier={h.tier} />
                </span>
                <span className="clamp"><Inline text={h.summary} /></span>
                <span className="card-meta"><span>{h.pkg.replace("@usedevhooks/", "")}</span><span aria-hidden="true">·</span><span>{h.category}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {openDoc && <Drawer doc={openDoc} onClose={() => set({ open: "" })} />}
    </article>
  );
}
