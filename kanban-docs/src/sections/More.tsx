import { useCallback, useState } from "react";
import { KanbanBoard } from "@usedevhooks/ui-pro";
import { Dropdown, Toggle } from "@usedevhooks/ui";
import { CodeBlock } from "../components/CodeBlock";
import { LazyMount } from "../components/LazyMount";
import { EventLog, type LogEntry } from "../components/EventLog";
import { Table } from "../components/Table";
import { COLUMNS, makeCards } from "../data";
import { useBoard } from "../useBoard";
import { DARK_FORM_CSS, SSR, THEME_CSS, THEME_TSX } from "../snippets";

const THEMES = [
  { id: "kb-default", label: "Package default", dot: "#3b6ef5" },
  { id: "kb-indigo", label: "Indigo", dot: "#4f46e5" },
  { id: "kb-emerald", label: "Emerald", dot: "#059669" },
  { id: "kb-rose", label: "Rose", dot: "#e11d48" },
  { id: "kb-dark", label: "Dark", dot: "#1c2230" },
];

export function Styling() {
  const [theme, setTheme] = useState("kb-indigo");
  const { cards, handlers } = useBoard(makeCards);
  const dark = theme === "kb-dark";
  return (
    <section className="sec" id="styling" aria-labelledby="styling-h">
      <h2 id="styling-h">Styling</h2>
      <p className="lead">The board is plain CSS with nine variables: <code>--hkk-accent</code>, <code>--hkk-ink</code>, <code>--hkk-muted</code>, <code>--hkk-surface</code>, <code>--hkk-column</code>, <code>--hkk-edge</code>, <code>--hkk-danger</code>, <code>--hkk-warn</code> and <code>--hkk-ok</code>.</p>
      <div className="callout warn"><p><strong>Set them on the board, not on a parent.</strong> The package defines the variables on its own root element, so a value set on a wrapper has no effect. Give the board a class with the <code>className</code> prop and set the variables on <code>.hk-kanban.your-class</code>.</p></div>
      <div className={`stage${dark ? " dark-stage" : ""}`}>
        <div className="stage-h"><span className="live">Live</span><span>Pick a theme. Each one is a class that sets the variables.</span></div>
        <div className="swatches" role="group" aria-label="Board theme" style={{ marginBottom: 12 }}>
          {THEMES.map((t) => (
            <button key={t.id} type="button" className="sw" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}><i style={{ background: t.dot }} />{t.label}</button>
          ))}
        </div>
        <LazyMount><KanbanBoard className={theme} columns={COLUMNS} cards={cards} ariaLabel="Theme demo board" {...handlers} onCardClick={undefined} /></LazyMount>
        {dark && <p className="status">The add and edit form is made of the shared form components, which are light, so it stays a light card on the dark board (see the CSS below).</p>}
      </div>
      <CodeBlock code={THEME_CSS} lang="css" title="styles.css" />
      <CodeBlock code={THEME_TSX} title="Board.tsx" />
      <p>The docs boards on this page use a slightly darker accent, warning and muted colour than the package defaults so that all text passes WCAG AA contrast. The "Package default" swatch shows the defaults. For a dark board, also keep the add and edit form light:</p>
      <CodeBlock code={DARK_FORM_CSS} lang="css" title="styles.css" />
    </section>
  );
}

export function Accessibility() {
  return (
    <section className="sec" id="accessibility" aria-labelledby="a11y-h">
      <h2 id="a11y-h">Accessibility</h2>
      <p className="lead">Checked against the rendered board.</p>
      <h3>Roles and labels</h3>
      <Table label="Roles and labels" head={["Part", "What it exposes"]} rows={[
        ["Board", <><code>role="region"</code> named by <code>ariaLabel</code> (default "Kanban board").</>],
        ["Toolbar", <><code>role="search"</code> with a "Search cards" box, "Filter by priority" and "Filter by assignee" selects, a "Starred" button with <code>aria-pressed</code>, and "+ Add card".</>],
        ["Column", <>A <code>section</code> labelled with its title and count, for example "In progress, 3 cards", with an <code>h3</code> heading.</>],
        ["Card", <>An <code>article</code> in a list, focusable (<code>tabindex="0"</code>), <code>aria-roledescription="draggable card"</code>, <code>aria-grabbed</code>, and a label that joins title, "starred", priority and assignee, for example "Rotate secrets, starred, High priority, assigned to Meena Kumar".</>],
        ["Card buttons", <>"Star {"<title>"}", "Edit {"<title>"}" and "Delete {"<title>"}", so each button names its card.</>],
        ["Announcements", <>A <code>role="status"</code> live region (<code>aria-live="polite"</code>) says "Picked up…", "…moved to In progress, position 1 of 3" and "Dropped…".</>],
      ]} />
      <h3>Keyboard</h3>
      <Table label="Keyboard map" head={["Key", "Where", "Action"]} rows={[
        [<kbd key="t">Tab</kbd>, "Board", "Move focus to the next card, button or filter."],
        [<kbd key="s">Space</kbd>, "Card", "Pick up the focused card. Press again to drop it."],
        [<kbd key="u">↑</kbd>, "Picked-up card", "Move it up within its column."],
        [<kbd key="d">↓</kbd>, "Picked-up card", "Move it down within its column."],
        [<kbd key="l">←</kbd>, "Picked-up card", "Move it to the previous column."],
        [<kbd key="r">→</kbd>, "Picked-up card", "Move it to the next column."],
        [<kbd key="e">Esc</kbd>, "Picked-up card", "Drop it where it is."],
        [<kbd key="n">Enter</kbd>, "Card", "Open it (onCardClick) when it is not picked up."],
        [<kbd key="f">Enter</kbd>, "Card form, title", "Submit the form. An empty title shows an error and stays open."],
        [<kbd key="g">Ctrl or ⌘ + Enter</kbd>, "Card form, description", "Submit the form."],
        [<kbd key="h">Esc</kbd>, "Card form", "Cancel. Inside an open dropdown it only closes the menu."],
        [<kbd key="i">Enter</kbd>, "Tags box", "Add the tag. A comma works too; Enter on an empty box submits."],
      ]} />
      <div className="callout"><p><strong>Touch:</strong> mouse drag uses the browser's native drag and drop, so it does not work with touch. On phones and tablets use the keyboard flow, or the edit form.</p></div>
    </section>
  );
}

const LOCALES = [{ value: "en-IN", label: "en-IN (India)" }, { value: "en-US", label: "en-US" }, { value: "en-GB", label: "en-GB" }, { value: "de-DE", label: "de-DE" }];

export function Playground() {
  const [strict, setStrict] = useState(false);
  const [toolbar, setToolbar] = useState(true);
  const [locale, setLocale] = useState("en-IN");
  const [add, setAdd] = useState(true);
  const [upd, setUpd] = useState(true);
  const [del, setDel] = useState(true);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const log = useCallback((name: string, detail: string) => {
    setEntries((p) => [{ id: Date.now() + Math.random(), at: new Date().toLocaleTimeString("en-IN", { hour12: false }), name, detail }, ...p].slice(0, 80));
  }, []);
  const { cards, handlers } = useBoard(makeCards, log);
  return (
    <section className="sec" id="playground" aria-labelledby="pg-h">
      <h2 id="pg-h">Playground</h2>
      <p className="lead">Switch props on and off and watch which callbacks fire. Turning a callback off removes its buttons from the board.</p>
      <div className="stage">
        <div className="stage-h"><span className="live">Live</span><span>Props</span></div>
        <div className="ctl" role="group" aria-label="Board props">
          <Toggle label="strictLimits" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
          <Toggle label="showToolbar" checked={toolbar} onChange={(e) => setToolbar(e.target.checked)} />
          <Toggle label="onCardAdd" checked={add} onChange={(e) => setAdd(e.target.checked)} />
          <Toggle label="onCardUpdate" checked={upd} onChange={(e) => setUpd(e.target.checked)} />
          <Toggle label="onCardDelete" checked={del} onChange={(e) => setDel(e.target.checked)} />
          <div style={{ width: 200 }}><Dropdown label="locale" value={locale} onChange={(v) => setLocale(String(v))} options={LOCALES} /></div>
        </div>
        <LazyMount>
          <KanbanBoard columns={COLUMNS} cards={cards} strictLimits={strict} showToolbar={toolbar} locale={locale} ariaLabel="Playground board"
            onCardMove={handlers.onCardMove} onCardClick={handlers.onCardClick} onReminderDue={handlers.onReminderDue}
            onCardAdd={add ? handlers.onCardAdd : undefined} onCardUpdate={upd ? handlers.onCardUpdate : undefined} onCardDelete={del ? handlers.onCardDelete : undefined} />
        </LazyMount>
      </div>
      <h3 style={{ marginTop: 0 }}>Event log</h3>
      <EventLog entries={entries} label="Playground event log" />
    </section>
  );
}

export function Faq() {
  return (
    <section className="sec faq" id="faq" aria-labelledby="faq-h">
      <h2 id="faq-h">FAQ</h2>
      <details><summary>How do I get access to the pro package?</summary><div><p>ui-pro is sold under a commercial license and delivered as tarballs. Use the request link in the footer and you will receive the six <code>.tgz</code> files described under Install. They are not available from npm or from this site.</p></div></details>
      <details><summary>What does the license allow?</summary><div><p>The terms come with your purchase and are in the package's <code>LICENSE</code> file. In short: it is private, commercial software, and the tarballs are not to be redistributed or published. This page is a summary, not legal advice.</p></div></details>
      <details><summary>Which browsers are supported?</summary><div><p>Current evergreen browsers. The board uses CSS variables, native HTML drag and drop and standard form elements, with no polyfills. Mouse drag is not available on touch screens, see below.</p></div></details>
      <details><summary>Does it work with Next.js and server rendering?</summary><div><p>Yes, as a client component. The package does not add a <code>"use client"</code> directive itself, so put one at the top of the file that renders the board (and inside any file that imports it from a server component). Reminders and the clock use the browser, so nothing runs on the server.</p><CodeBlock code={SSR} title="app/board.tsx" /></div></details>
      <details><summary>Does the board save my cards?</summary><div><p>No. It is controlled: you own <code>cards</code> and apply each callback, as in the recipe above. Save the array to your API, <code>localStorage</code> or a store. Remember to clear <code>reminder</code> in <code>onReminderDue</code> before you save.</p></div></details>
      <details><summary>Does drag and drop work on phones?</summary><div><p>No. Native drag and drop is for mouse and pen. On touch devices use the keyboard flow with an external keyboard, or open a card's edit form to change its details. If you need a "move to…" menu, build it with <code>onCardClick</code> and <code>moveKanbanCard</code>.</p></div></details>
      <details><summary>Can I get reminders when the page is closed?</summary><div><p>No. Reminders are checked every 15 seconds while the board is mounted. For background delivery, store <code>reminder</code> on your server and send email or push from there.</p></div></details>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site">
      <p><strong>KanbanBoard</strong> from <code>@usedevhooks/ui-pro</code> {__UI_PRO_VERSION__}</p>
      <p><a href="mailto:licensing@example.com?subject=Request%20access%20to%20%40usedevhooks%2Fui-pro">Request access</a> · contact: licensing@example.com (placeholder, replace before launch)</p>
      <p>The package is private commercial software and is not available for download from this site.</p>
    </footer>
  );
}
