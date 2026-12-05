import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ENTRIES, hrefOf, searchEntries } from "../content";
import { PAGES } from "../nav";
import { TierBadge } from "./Badges";

interface Item { id: string; group: "Page" | "Hook" | "Component"; label: string; hint: string; to: string; mono: boolean; pro?: boolean }

const pageItems = (q: string): Item[] => {
  const t = q.trim().toLowerCase();
  return PAGES.filter((p) => !t || p.label.toLowerCase().includes(t) || p.desc.toLowerCase().includes(t))
    .map((p) => ({ id: `p-${p.to}`, group: "Page", label: p.label, hint: p.desc, to: p.to, mono: false }));
};

function build(q: string): Item[] {
  const t = q.trim();
  const found = t
    ? searchEntries(t, 14)
    : [...ENTRIES.filter((e) => e.kind !== "component").slice(0, 4), ...ENTRIES.filter((e) => e.kind === "component").slice(0, 4)];
  const entries: Item[] = found.map((e) => ({
    id: `e-${e.kind}-${e.slug}`, group: e.kind === "component" ? "Component" : "Hook", label: e.name, hint: e.summary, to: hrefOf(e), mono: true, pro: e.tier === "pro",
  }));
  const order = { Page: 0, Hook: 1, Component: 2 } as const;
  return [...pageItems(t), ...entries].sort((a, b) => order[a.group] - order[b.group]);
}

/** Command palette: Ctrl/Cmd+K or "/" opens it. Groups results into Page, Hook and Component. */
export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const items = useMemo(() => build(q), [q]);

  useEffect(() => {
    if (!open) return;
    setQ(""); setActive(0);
    const opener = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    return () => opener?.focus?.();
  }, [open]);

  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [active, items]);

  if (!open) return null;
  const go = (it: Item) => { navigate(it.to); onClose(); };
  const groups = (["Page", "Hook", "Component"] as const).map((g) => ({ g, rows: items.filter((i) => i.group === g) })).filter((x) => x.rows.length);

  return (
    <div className="palette-wrap" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette"
        onKeyDown={(e) => {
          if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); }
          else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter" && items[active]) { e.preventDefault(); go(items[active]); }
          else if (e.key === "Tab") { e.preventDefault(); }
        }}>
        <div className="palette-in">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3" /></svg>
          <input
            ref={inputRef} value={q} type="text" placeholder="Search pages, hooks and components"
            role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" aria-label="Search pages, hooks and components"
            aria-activedescendant={items[active] ? items[active].id : undefined}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
          />
          <span className="kbd" aria-hidden="true">Esc</span>
        </div>
        <div className="palette-list" id="palette-list" role="listbox" aria-label="Results" ref={listRef}>
          {items.length === 0 && <div style={{ padding: 16, color: "var(--ink2)" }}>Nothing matches "{q}".</div>}
          {groups.map(({ g, rows }) => (
            <div key={g} role="group" aria-label={g}>
              <div className="palette-g" aria-hidden="true">{g}</div>
              {rows.map((it) => {
                const idx = items.indexOf(it);
                return (
                  <div key={it.id} id={it.id} role="option" aria-selected={idx === active} className="palette-item" onMouseMove={() => setActive(idx)} onClick={() => go(it)}>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontFamily: it.mono ? "var(--mono)" : undefined, fontWeight: 600 }}>{it.label}</span>
                      <span className="result-d" style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.hint}</span>
                    </span>
                    {it.pro !== undefined && <TierBadge tier={it.pro ? "pro" : "free"} />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="palette-foot" aria-hidden="true"><span>Up and down to move</span><span>Enter to open</span><span>Esc to close</span></div>
      </div>
    </div>
  );
}
