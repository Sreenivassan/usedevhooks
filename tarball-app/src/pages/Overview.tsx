import { Link } from "react-router-dom";
import { BarChart, DonutChart } from "@usedevhooks/ui";
import { COMPONENTS, HOOKS, registryStats } from "../content";
import { PAGES } from "../nav";

const group = (xs: Array<string | undefined>) => {
  const m = new Map<string, number>();
  xs.forEach((x) => m.set(x ?? "Other", (m.get(x ?? "Other") ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

/** Dashboard. Every figure comes from the content registry, so it cannot drift from the pages. */
export default function Overview() {
  const s = registryStats();
  const short = (p: string) => p.replace("@usedevhooks/", "");
  const hookCats = group(HOOKS.map((h) => h.category));
  const compCats = group(COMPONENTS.map((c) => c.category));

  return (
    <article className="doc wide" aria-labelledby="page-title">
      <header className="doc-h" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <h1 id="page-title" tabIndex={-1}>Overview</h1>
        <p className="lead" style={{ margin: 0 }}>What is documented here, counted from the page registry. Nothing on this page is typed in by hand.</p>
      </header>

      <div className="tiles">
        <dl className="tile"><dt>Hooks</dt><dd className="num">{s.hooks}<small>in {s.packages.filter((p) => p.hooks > 0).length} packages</small></dd></dl>
        <dl className="tile"><dt>Components</dt><dd className="num">{s.components}<small>in {s.packages.filter((p) => p.components > 0).length} packages</small></dd></dl>
        <dl className="tile"><dt>Pro exports</dt><dd className="num">{s.pro}<small>{s.free} are free</small></dd></dl>
        <dl className="tile"><dt>API rows</dt><dd className="num">{s.apiRows}<small>{s.examples} code examples</small></dd></dl>
      </div>

      <div className="two-col">
        <section className="panel" aria-labelledby="h-pk" style={{ marginTop: 0 }}>
          <div className="panel-h"><h2 id="h-pk" style={{ font: "600 15px/20px var(--font)" }}>Pages per package</h2></div>
          <div className="panel-b">
            <BarChart
              ariaLabel="Documented pages per package, hooks and components" categories={s.packages.map((p) => short(p.pkg))} height={240}
              series={[{ name: "Hooks", data: s.packages.map((p) => p.hooks) }, { name: "Components", data: s.packages.map((p) => p.components) }]}
            />
          </div>
        </section>
        <section className="panel" aria-labelledby="h-tier" style={{ marginTop: 0 }}>
          <div className="panel-h"><h2 id="h-tier" style={{ font: "600 15px/20px var(--font)" }}>Free and Pro</h2></div>
          <div className="panel-b">
            <DonutChart ariaLabel="Free and Pro pages" data={[{ label: "Free", value: s.free }, { label: "Pro", value: s.pro, color: "var(--pro)" }]} centerLabel="pages" />
          </div>
        </section>
      </div>

      <div className="two-col even" style={{ marginTop: 16 }}>
        {([["Hooks by category", "/hooks", hookCats], ["Components by category", "/components", compCats]] as const).map(([title, to, rows]) => (
          <section key={title} className="panel" aria-label={title}>
            <div className="panel-h"><h2 style={{ font: "600 15px/20px var(--font)" }}>{title}</h2><Link to={to} style={{ marginLeft: "auto" }}>Browse all</Link></div>
            <ul className="sitemap">
              {rows.map(([cat, n]) => (
                <li key={cat} style={{ gridTemplateColumns: "minmax(0, 1fr) auto" }}>
                  <Link to={`${to}?cat=${encodeURIComponent(cat)}`}>{cat}</Link>
                  <span className="count num">{n}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="panel" aria-labelledby="h-map" style={{ marginTop: 16 }}>
        <div className="panel-h"><h2 id="h-map" style={{ font: "600 15px/20px var(--font)" }}>Where each page is set</h2></div>
        <ul className="sitemap">
          {PAGES.map((p) => (
            <li key={p.to}>
              <Link to={p.to}>{p.label}</Link>
              <span style={{ color: "var(--ink2)" }}>{p.desc}. <code>{p.src}</code></span>
            </li>
          ))}
          <li><span>Hook and component pages</span><span style={{ color: "var(--ink2)" }}>One object per page in <code>src/content/*.tsx</code>. The catalogs, search, palette and these counts pick it up on their own.</span></li>
        </ul>
      </section>
    </article>
  );
}
