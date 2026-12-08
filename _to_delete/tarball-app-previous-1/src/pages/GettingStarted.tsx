import { Link } from "react-router-dom";
import { CodeBlock } from "../components/CodeBlock";
import { SITE } from "../content/site";

export const GS_SECTIONS = [
  { id: "free", label: "Free packages" },
  { id: "pro", label: "Pro packages" },
  { id: "first-hook", label: "Your first hook" },
  { id: "ci", label: "CI and deployment" },
];

export default function GettingStarted() {
  return (
    <article className="doc" aria-labelledby="page-title">
      <header className="doc-h" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <h1 id="page-title" tabIndex={-1}>Getting started</h1>
        <p className="lead" style={{ margin: 0 }}>Install the free packages from npm and the Pro packages from the private tarballs a licence includes.</p>
      </header>

      <section id="free" aria-labelledby="h-free" style={{ marginTop: 0 }}>
        <h2 id="h-free">Free packages</h2>
        <CodeBlock code="npm install @usedevhooks/hooks @usedevhooks/soixa" lang="bash" title="terminal" />
        {!(SITE.onNpm.hooks && SITE.onNpm.soixa) && (
          <p className="callout" role="note">
            <span>
              <strong>Release status.</strong>{" "}
              {SITE.onNpm.soixa ? "@usedevhooks/soixa is on npm. " : ""}
              {!SITE.onNpm.hooks && "@usedevhooks/hooks is not yet on the public npm registry. "}
              Until it is, install it from its tarball exactly as shown for Pro below.
            </span>
          </p>
        )}
        <p>React 17 or later is a peer dependency. <code>@usedevhooks/hooks</code> installs <code>@usedevhooks/soixa</code> for you; it is the HTTP client behind <Link to="/hooks/useApi">useApi</Link>.</p>
      </section>

      <section id="pro" aria-labelledby="h-pro">
        <h2 id="h-pro">Pro packages</h2>
        <p style={{ marginTop: 8 }}>
          The Pro packages are not on a public registry. A licensed customer receives these tarballs:
        </p>
        <ul className="list">{SITE.proTarballs.map((t) => <li key={t}><code>{t}</code></li>)}</ul>
        <p>Put them in an <code>artifacts/</code> folder next to your <code>package.json</code> and reference them as local files. This is how a licensed customer installs them:</p>
        <CodeBlock
          lang="json" title="package.json"
          code={`{\n  "dependencies": {\n    "@usedevhooks/hooks-pro": "file:./artifacts/usedevhooks-hooks-pro-1.0.0.tgz",\n    "@usedevhooks/ui-pro": "file:./artifacts/usedevhooks-ui-pro-1.0.0.tgz"\n  }\n}`}
        />
        <CodeBlock code="npm install" lang="bash" title="terminal" />
        <p>
          Keep the tarballs out of your public repository and out of your build output. Do not put them in <code>public/</code>. If you build in CI, download them from a private place
          (for example a private releases repository, using a token stored as a CI secret) before <code>npm install</code>.
        </p>
        <p>No download link is published here on purpose. To get the tarballs, see <Link to="/get-access">Get access</Link>.</p>
      </section>

      <section id="first-hook" aria-labelledby="h-first">
        <h2 id="h-first">Your first hook</h2>
        <CodeBlock
          title="TypeScript (TSX)"
          code={`import { useStorage } from "@usedevhooks/hooks";\nimport { useHotkeys } from "@usedevhooks/hooks-pro";\n\nexport function Cart() {\n  const [total, setTotal] = useStorage("local", "cart-total", 1250000); // Rs 12,50,000\n  useHotkeys("mod+k", () => setTotal(0));\n  return <p>Total: Rs {new Intl.NumberFormat("en-IN").format(total)}</p>;\n}`}
        />
        <p>Next, open <Link to="/hooks/useApi">useApi</Link> for data fetching, or <Link to="/hooks/useValidation">useValidation</Link> for forms.</p>
      </section>

      <section id="ci" aria-labelledby="h-ci">
        <h2 id="h-ci">CI and deployment</h2>
        <p style={{ marginTop: 8 }}>In a pipeline, fetch the tarballs from a private location before installing. With GitHub Actions and a private releases repository:</p>
        <CodeBlock
          lang="yaml" title=".github/workflows/build.yml (excerpt)"
          code={`- name: Fetch Pro packages\n  env:\n    GH_TOKEN: \${{ secrets.PRO_PACKAGES_TOKEN }}\n  run: |\n    mkdir -p artifacts\n    gh release download v1.0.0 --repo YOUR_ORG/your-private-releases --pattern '*.tgz' --dir artifacts\n- run: npm ci\n- run: npm run build`}
        />
        <p>Use a fine-grained token limited to read access on that one repository, and never commit it.</p>
      </section>
    </article>
  );
}
