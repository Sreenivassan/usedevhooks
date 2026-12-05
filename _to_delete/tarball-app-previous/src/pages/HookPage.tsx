import { Link, useParams } from "react-router-dom";
import { CodeBlock } from "../components/CodeBlock";
import { ApiTable } from "../components/ApiTable";
import { Inline } from "../components/Inline";
import { TierBadge } from "../components/Badges";
import { HOOKS, bySlug, neighbours } from "../content";
import { SITE } from "../content/site";
import NotFound from "./NotFound";

export const HOOK_SECTIONS = [
  { id: "overview", label: "What it does" },
  { id: "install", label: "Install" },
  { id: "minimal", label: "Minimal example" },
  { id: "demo", label: "Live demo" },
  { id: "api", label: "API" },
  { id: "examples", label: "Examples" },
  { id: "gotchas", label: "Edge cases" },
  { id: "related", label: "Related hooks" },
] as const;

function installFor(pkg: string, tier: "free" | "pro") {
  const short = pkg.replace("@usedevhooks/", "");
  if (tier === "pro") {
    return {
      lang: "json",
      code: `{\n  "dependencies": {\n    "${pkg}": "file:./artifacts/usedevhooks-${short}-1.0.0.tgz"\n  }\n}`,
      note: <>This package is private. A licensed customer receives the tarball and installs it from a local path, as above. See <Link to="/getting-started">Getting started</Link> and <Link to="/get-access">Get access</Link>.</>,
    };
  }
  const key = short === "soixa" ? "soixa" : "hooks";
  return {
    lang: "bash",
    code: `npm install ${pkg}`,
    note: SITE.onNpm[key] ? null : <>The public npm release of <code>{pkg}</code> is pending. Until then, install it from its tarball the same way as the Pro packages (see <Link to="/getting-started">Getting started</Link>).</>,
  };
}

export default function HookPage() {
  const { slug } = useParams();
  const hook = bySlug(slug);
  if (!hook) return <NotFound />;
  const { prev, next } = neighbours(hook.slug);
  const inst = installFor(hook.pkg, hook.tier);
  const Demo = hook.Demo;
  const related = hook.related.map((s) => HOOKS.find((h) => h.slug === s)).filter(Boolean) as typeof HOOKS;
  const apiRows = hook.api.reduce((n, t) => n + t.rows.length, 0);

  return (
    <article className="doc" aria-labelledby="page-title">
      <header className="doc-h" style={{ alignItems: "flex-start", flexDirection: "column", gap: 8 }}>
        <div className="row" style={{ gap: 8 }}>
          <TierBadge tier={hook.tier} />
          <span className="code-inline">{hook.pkg}</span>
        </div>
        <h1 id="page-title" tabIndex={-1} style={{ fontFamily: "var(--mono)" }}>{hook.name}</h1>
        <p className="lead" style={{ margin: 0 }}><Inline text={hook.summary} /></p>
      </header>

      <section id="overview" aria-labelledby="h-overview" style={{ marginTop: 0 }}>
        <h2 id="h-overview">What it does</h2>
        <p style={{ marginTop: 8, color: "var(--ink2)" }}>Use it when:</p>
        <ul className="list">{hook.when.map((w) => <li key={w}><Inline text={w} /></li>)}</ul>
      </section>

      <section id="install" aria-labelledby="h-install">
        <h2 id="h-install">Install</h2>
        <CodeBlock code={inst.code} lang={inst.lang} title={inst.lang === "json" ? "package.json" : "terminal"} />
        {inst.note && <p style={{ color: "var(--ink2)" }}>{inst.note}</p>}
      </section>

      <section id="minimal" aria-labelledby="h-minimal">
        <h2 id="h-minimal">Minimal example</h2>
        <CodeBlock code={hook.minimal} title="TypeScript (TSX)" />
      </section>

      <section id="demo" aria-labelledby="h-demo">
        <h2 id="h-demo">Live demo</h2>
        <p style={{ color: "var(--ink2)", marginTop: 8 }}>{hook.demoTitle}. This is the real hook running in your browser.</p>
        <Demo />
      </section>

      <section id="api" aria-labelledby="h-api">
        <h2 id="h-api">API</h2>
        <p style={{ color: "var(--ink2)", marginTop: 8 }}>{apiRows} documented {apiRows === 1 ? "entry" : "entries"}, from the package's published type definitions.</p>
        <CodeBlock code={hook.signature} title="Type signature" />
        {hook.api.map((t) => <ApiTable key={t.title} table={t} />)}
      </section>

      <section id="examples" aria-labelledby="h-examples">
        <h2 id="h-examples">Examples</h2>
        {hook.examples.map((e) => (
          <div key={e.title} style={{ marginTop: 16 }}>
            <h3 style={{ font: "600 14px/20px var(--font)", margin: "0 0 4px" }}>{e.title}</h3>
            <p style={{ color: "var(--ink2)", margin: "0 0 8px" }}><Inline text={e.desc} /></p>
            <CodeBlock code={e.code} title="TypeScript (TSX)" />
          </div>
        ))}
      </section>

      <section id="gotchas" aria-labelledby="h-gotchas">
        <h2 id="h-gotchas">Edge cases and gotchas</h2>
        <ul className="list" style={{ marginTop: 8 }}>{hook.gotchas.map((g) => <li key={g}><Inline text={g} /></li>)}</ul>
      </section>

      <section id="related" aria-labelledby="h-related">
        <h2 id="h-related">Related hooks</h2>
        <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", marginTop: 8 }}>
          {related.map((r) => (
            <Link key={r.slug} to={`/hooks/${r.slug}`} className="card">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <strong style={{ fontFamily: "var(--mono)", fontSize: 13 }}>{r.name}</strong>
                <TierBadge tier={r.tier} />
              </div>
              <div style={{ color: "var(--ink2)", marginTop: 4 }}>{r.summary}</div>
            </Link>
          ))}
        </div>
      </section>

      <nav className="pager" aria-label="Previous and next hook">
        {prev ? <Link to={`/hooks/${prev.slug}`} rel="prev"><small>Previous</small><strong style={{ fontFamily: "var(--mono)" }}>{prev.name}</strong></Link> : <span />}
        {next ? <Link to={`/hooks/${next.slug}`} rel="next" className="next"><small>Next</small><strong style={{ fontFamily: "var(--mono)" }}>{next.name}</strong></Link> : <span />}
      </nav>
    </article>
  );
}
