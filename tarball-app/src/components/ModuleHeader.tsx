import { Link } from "react-router-dom";
import type { ReactNode } from "react";

/** Title, lead line and the list of real exports a module page is built from. */
export function ModuleHeader({ title, lead, uses }: { title: string; lead: ReactNode; uses: Array<{ name: string; to: string }> }) {
  return (
    <header className="doc-h" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8, marginBottom: 0 }}>
      <h1 id="page-title" tabIndex={-1}>{title}</h1>
      <p className="lead" style={{ margin: 0 }}>{lead}</p>
      <div className="builtwith">
        <span>Built with</span>
        {uses.map((u) => <Link key={u.name} to={u.to}>{u.name}</Link>)}
      </div>
    </header>
  );
}
