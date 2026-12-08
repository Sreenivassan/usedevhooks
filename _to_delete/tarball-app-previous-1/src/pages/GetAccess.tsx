import { Link } from "react-router-dom";
import { SITE } from "../content/site";

export const ACCESS_SECTIONS = [
  { id: "what", label: "What you get" },
  { id: "contact", label: "Contact" },
];

export default function GetAccess() {
  return (
    <article className="doc" aria-labelledby="page-title">
      <header className="doc-h" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <h1 id="page-title" tabIndex={-1}>Get access to Pro</h1>
        <p className="lead" style={{ margin: 0 }}>Pro packages are delivered privately to licensed customers.</p>
      </header>

      <section id="what" aria-labelledby="h-what" style={{ marginTop: 0 }}>
        <h2 id="h-what">What you get</h2>
        <ul className="list" style={{ marginTop: 8 }}>
          <li><code>@usedevhooks/hooks-pro</code>: ten hooks including <code>useOfflineQueue</code>, <code>useCalendar</code> and <code>useCamera</code>.</li>
          <li><code>@usedevhooks/ui-pro</code>: Pro UI components that build on the Pro hooks.</li>
          <li>The tarballs and the installation steps in <Link to="/getting-started">Getting started</Link>.</li>
        </ul>
      </section>

      <section id="contact" aria-labelledby="h-contact">
        <h2 id="h-contact">Contact</h2>
        <p style={{ marginTop: 8 }}>
          Write to <a href={`mailto:${SITE.contactEmail}?subject=Hookify%20Pro%20access`}>{SITE.contactEmail}</a> with your company name, the packages you need and how many developers will use them.
        </p>
        <p className="callout" role="note"><span><strong>Placeholder.</strong> {SITE.contactNote}</span></p>
      </section>
    </article>
  );
}
