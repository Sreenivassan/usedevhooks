import { useState } from "react";
import { KanbanBoard, moveKanbanCard, type KanbanCard } from "@usedevhooks/ui-pro";
import { CodeBlock } from "../components/CodeBlock";
import { Stage } from "../components/Stage";
import { COLUMNS, makeCards } from "../data";
import { useBoard } from "../useBoard";
import { INSTALL_CMD, PKG_JSON, QUICK, REFRESH_CMD, STYLES_IMPORT } from "../snippets";

export function Hero() {
  const { cards, handlers } = useBoard(makeCards);
  return (
    <section className="sec hero" id="top" aria-labelledby="hero-h" style={{ paddingTop: 36 }}>
      <h1 id="hero-h">KanbanBoard <span>@usedevhooks/ui-pro</span></h1>
      <p className="lead">A controlled kanban board for React: drag cards between columns, add and edit them with a full form, filter, star, set reminders and keep work in progress under a limit. Everything below is the real component.</p>
      <ul className="badges" aria-label="Highlights">
        <li>React 19</li><li>TypeScript</li><li>Keyboard and screen reader friendly</li><li>No dependencies besides @usedevhooks/ui</li>
      </ul>
      <div className="cta"><a className="btn primary" href="#install">Install</a><a className="btn" href="#quickstart">Quick start</a><a className="btn" href="#playground">Playground</a></div>
      <h2 className="sr-only">Live board</h2>
      <div className="stage">
        <div className="stage-h"><span className="live">Live</span><span>Drag a card, press + Add card, edit or star one. One card has a reminder about a minute from now.</span></div>
        <KanbanBoard columns={COLUMNS} cards={cards} ariaLabel="Hero demo board" {...handlers} onCardClick={undefined} />
      </div>
    </section>
  );
}

export function Install() {
  return (
    <section className="sec" id="install" aria-labelledby="install-h">
      <h2 id="install-h">Install</h2>
      <p className="lead">ui-pro is a private package. It is delivered to you as <code>.tgz</code> files and installed from disk, never from the npm registry.</p>
      <div className="callout"><p><strong>You received six tarballs:</strong> ui-pro, ui, hooks-pro, hooks, icons and soixa. Put them in a folder next to your project, for example <code>../artifacts</code>.</p></div>
      <h3>1. Point package.json at the files</h3>
      <p>The <code>overrides</code> block makes npm use your local tarballs for the packages ui-pro and ui depend on, so it never looks for them on the public registry.</p>
      <CodeBlock code={PKG_JSON} lang="json" title="package.json" />
      <h3>2. Install</h3>
      <CodeBlock code={INSTALL_CMD} lang="bash" title="terminal" />
      <h3>3. Import the styles once</h3>
      <p>The board uses <code>@usedevhooks/ui</code> components inside its card form, so both stylesheets are needed.</p>
      <CodeBlock code={STYLES_IMPORT} title="main.tsx" />
      <h3>Getting a new tarball</h3>
      <p>When you receive an updated <code>.tgz</code> with the same file name, a normal <code>npm install</code> can fail with <code>EINTEGRITY</code>, because npm remembers the checksum of the old file. Replace the file, then reinstall without the lockfile:</p>
      <CodeBlock code={REFRESH_CMD} lang="bash" title="terminal" />
      <p>A project script (for example <code>npm run refresh</code>) that runs those two commands saves remembering them.</p>
    </section>
  );
}

export function QuickStart() {
  const [cards, setCards] = useState<KanbanCard[]>([
    { id: "1", columnId: "todo", title: "Write the spec", priority: "high" },
    { id: "2", columnId: "todo", title: "Review the pipeline" },
    { id: "3", columnId: "done", title: "Set up staging" },
  ]);
  return (
    <section className="sec" id="quickstart" aria-labelledby="qs-h">
      <h2 id="qs-h">Quick start</h2>
      <p className="lead">The smallest working board: columns, cards, and <code>onCardMove</code> with the <code>moveKanbanCard</code> helper.</p>
      <div className="two qs">
        <CodeBlock code={QUICK} title="Board.tsx" />
        <Stage title="This is the code on the left">
          <KanbanBoard columns={[{ id: "todo", title: "To do" }, { id: "done", title: "Done" }]} cards={cards} ariaLabel="Quick start board" onCardMove={(move) => setCards((c) => moveKanbanCard(c, move))} />
        </Stage>
      </div>
    </section>
  );
}
