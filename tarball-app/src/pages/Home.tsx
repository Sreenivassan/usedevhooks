import { Link } from "react-router-dom";
import { CodeBlock } from "../components/CodeBlock";
import { TierBadge } from "../components/Badges";
import { GROUPS, HOOKS } from "../content";

export const HOME_SECTIONS = [
  { id: "what", label: "What is Hookify" },
  { id: "free-vs-pro", label: "Free vs Pro" },
  { id: "install", label: "Install" },
  { id: "start", label: "Start here" },
];

export default function Home() {
  const free = HOOKS.filter((h) => h.tier === "free").length;
  const pro = HOOKS.filter((h) => h.tier === "pro").length;
  return (
    <article className="doc" aria-labelledby="page-title">
      <header className="doc-h" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <h1 id="page-title" tabIndex={-1} style={{ fontSize: 30, lineHeight: "38px" }}>Hookify</h1>
        <p className="lead" style={{ margin: 0 }}>
          React hooks you can read, try and ship. Every page has a live demo running the real package, a full API table and the edge cases that bite in production.
        </p>
      </header>

      <section id="what" aria-labelledby="h-what" style={{ marginTop: 0 }}>
        <h2 id="h-what">What is Hookify</h2>
        <p style={{ marginTop: 8 }}>
          Hookify is a set of typed React hooks published under the <code>@usedevhooks</code> scope. They cover data fetching, forms, storage, offline sync,
          scheduling and device features, and work with React 17 and later. The free packages cover everyday needs; the Pro packages add the harder pieces such as an
          offline queue, a calendar engine and camera capture.
        </p>
        <div className="stats" style={{ marginTop: 12 }}>
          <dl className="stat" style={{ margin: 0 }}><dt>Free hooks and clients</dt><dd className="num">{free}</dd></dl>
          <dl className="stat" style={{ margin: 0 }}><dt>Pro hooks</dt><dd className="num">{pro}</dd></dl>
          <dl className="stat" style={{ margin: 0 }}><dt>Live demos</dt><dd className="num">{HOOKS.length}</dd></dl>
        </div>
      </section>

      <section id="free-vs-pro" aria-labelledby="h-fvp">
        <h2 id="h-fvp">Free vs Pro</h2>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", marginTop: 12 }}>
          {GROUPS.map((g) => (
            <div key={g.id} className="panel">
              <div className="panel-h">
                <h3>{g.title}</h3>
                <TierBadge tier={g.tier} />
                <span className="count num" style={{ marginLeft: "auto" }}>{g.hooks.length}</span>
              </div>
              <div className="panel-b">
                <p style={{ margin: "0 0 8px" }}><code>{g.pkg}</code></p>
                <ul className="list" style={{ margin: 0 }}>
                  {g.hooks.map((h) => <li key={h.slug}><Link to={`/hooks/${h.slug}`} style={{ fontFamily: "var(--mono)" }}>{h.name}</Link></li>)}
                </ul>
              </div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 12, color: "var(--ink2)" }}>
          Pro packages are private. They are delivered as tarballs to licensed customers, see <Link to="/get-access">Get access</Link>.
        </p>
      </section>

      <section id="install" aria-labelledby="h-install">
        <h2 id="h-install">Install</h2>
        <p style={{ marginTop: 8 }}>Free packages:</p>
        <CodeBlock code="npm install @usedevhooks/hooks @usedevhooks/soixa" lang="bash" title="terminal" />
        <p>Pro packages, as a licensed customer installs them from the tarball you receive:</p>
        <CodeBlock
          lang="json" title="package.json"
          code={`{\n  "dependencies": {\n    "@usedevhooks/hooks-pro": "file:./artifacts/usedevhooks-hooks-pro-1.0.0.tgz"\n  }\n}`}
        />
        <p>See <Link to="/getting-started">Getting started</Link> for the full steps.</p>
      </section>

      <section id="start" aria-labelledby="h-start">
        <h2 id="h-start">Start here</h2>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", marginTop: 12 }}>
          <Link to={`/hooks/${HOOKS[0].slug}`} className="card">
            <strong style={{ fontFamily: "var(--mono)" }}>{HOOKS[0].name}</strong>
            <div style={{ color: "var(--ink2)", marginTop: 4 }}>{HOOKS[0].summary}</div>
          </Link>
          <Link to="/getting-started" className="card">
            <strong>Getting started</strong>
            <div style={{ color: "var(--ink2)", marginTop: 4 }}>Install the free and Pro packages and try your first hook.</div>
          </Link>
        </div>
      </section>
    </article>
  );
}
