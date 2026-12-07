import { useState, type ReactNode } from "react";
import { KanbanBoard } from "@usedevhooks/ui-pro";
import { Dropdown, Toggle } from "@usedevhooks/ui";
import { CodeBlock } from "../components/CodeBlock";
import { Stage } from "../components/Stage";
import { COLUMNS, at, inMs, makeCards } from "../data";
import { useBoard } from "../useBoard";
import { ADD, DND, FILTERS, RECIPE, REMINDERS, TAGS, UPDATE, WIP } from "../snippets";

function Feature({ id, k, title, children }: { id: string; k: string; title: string; children: ReactNode }) {
  return (
    <article className="feat" id={id} aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`}><span className="k" aria-hidden="true">{k}</span>{title}</h3>
      {children}
    </article>
  );
}

const col = (...ids: string[]) => COLUMNS.filter((c) => ids.includes(c.id));
const cardsIn = (...ids: string[]) => () => makeCards().filter((c) => ids.includes(c.columnId));

function DndDemo() {
  const { cards, handlers } = useBoard(cardsIn("backlog", "doing", "review"));
  const [status, setStatus] = useState("Move a card, then read this line.");
  const name = (id: string) => COLUMNS.find((c) => c.id === id)?.title ?? id;
  return (
    <>
      <KanbanBoard columns={col("backlog", "doing", "review")} cards={cards} ariaLabel="Drag and drop demo board" showToolbar={false}
        onCardMove={(m) => { handlers.onCardMove(m); setStatus(`Moved "${cards.find((c) => c.id === m.cardId)?.title}" from ${name(m.fromColumnId)} to ${name(m.toColumnId)}, position ${m.index + 1}.`); }} />
      <p className="status" role="status">{status}</p>
    </>
  );
}

function AddDemo() {
  const { cards, handlers } = useBoard(cardsIn("backlog", "doing"));
  const [dflt, setDflt] = useState("backlog");
  return (
    <>
      <div className="ctl" style={{ maxWidth: 280 }}>
        <Dropdown label="defaultColumnId" value={dflt} onChange={(v) => setDflt(String(v))} options={COLUMNS.slice(0, 2).map((c) => ({ value: c.id, label: c.title }))} />
      </div>
      <KanbanBoard columns={col("backlog", "doing")} cards={cards} defaultColumnId={dflt} ariaLabel="Add card demo board" onCardMove={handlers.onCardMove} onCardAdd={handlers.onCardAdd} onCardDelete={handlers.onCardDelete} />
    </>
  );
}

function UpdateDemo() {
  const { cards, handlers } = useBoard(cardsIn("backlog", "doing"));
  const [last, setLast] = useState<string>("");
  return (
    <>
      <KanbanBoard columns={col("backlog", "doing")} cards={cards} ariaLabel="Edit card demo board" onCardMove={handlers.onCardMove}
        onCardUpdate={(next) => { handlers.onCardUpdate(next); setLast(JSON.stringify(next, null, 2)); }} />
      <p className="status">Last card passed to <code>onCardUpdate</code>:</p>
      <pre className="json" tabIndex={0} aria-label="Last updated card">{last || "Edit or star a card."}</pre>
    </>
  );
}

function TagsDemo() {
  const { cards, handlers } = useBoard(cardsIn("backlog", "review"));
  return <KanbanBoard columns={col("backlog", "review")} cards={cards} ariaLabel="Tags demo board" onCardMove={handlers.onCardMove} onCardAdd={handlers.onCardAdd} onCardUpdate={handlers.onCardUpdate} />;
}

function FiltersDemo() {
  const { cards, handlers } = useBoard(makeCards);
  return <KanbanBoard columns={COLUMNS} cards={cards} ariaLabel="Filters demo board" onCardMove={handlers.onCardMove} onCardUpdate={handlers.onCardUpdate} />;
}

function RemindersDemo() {
  const { cards, setCards, handlers } = useBoard(cardsIn("backlog", "doing"));
  const [msg, setMsg] = useState("");
  const set = (reminder: string, text: string) => { setCards((c) => c.map((x) => (x.id === "c2" ? { ...x, reminder } : x))); setMsg(text); };
  return (
    <>
      <div className="ctl">
        <button type="button" className="btn sm" onClick={() => set(inMs(60_000), "Reminder set for about a minute from now. Keep this page open.")}>Remind me in about a minute</button>
        <button type="button" className="btn sm" onClick={() => set(at(0, 0, 1), "Reminder set in the past. It fires on the next 15 second check.")}>Set a reminder that has passed</button>
      </div>
      <KanbanBoard columns={col("backlog", "doing")} cards={cards} ariaLabel="Reminders demo board" onCardMove={handlers.onCardMove} onCardUpdate={handlers.onCardUpdate} onReminderDue={handlers.onReminderDue} />
      <p className="status" role="status">{msg || 'The button targets the card "Add dark mode to the Android app".'}</p>
    </>
  );
}

function WipDemo() {
  const [strict, setStrict] = useState(true);
  const { cards, handlers } = useBoard(() => [
    ...makeCards().filter((c) => c.columnId === "backlog").slice(0, 2),
    ...makeCards().filter((c) => c.columnId === "doing"),
  ]);
  const cols = [{ id: "backlog", title: "Backlog", color: "#64748b" }, { id: "doing", title: "In progress", color: "#2563eb", limit: 2 }];
  return (
    <>
      <div className="ctl"><Toggle label="strictLimits" checked={strict} onChange={(e) => setStrict(e.target.checked)} /></div>
      <KanbanBoard columns={cols} cards={cards} strictLimits={strict} showToolbar={false} ariaLabel="WIP limit demo board" onCardMove={handlers.onCardMove} />
      <p className="status" role="status">{strict ? '"In progress" holds 2 of 2. Moving another card there is rejected.' : '"In progress" is highlighted when over its limit, but moves still work.'}</p>
    </>
  );
}

function RecipeDemo() {
  const { cards, handlers } = useBoard(cardsIn("backlog", "doing", "done"));
  const counts = ["backlog", "doing", "done"].map((id) => `${id}: ${cards.filter((c) => c.columnId === id).length}`).join("   ");
  return (
    <>
      <KanbanBoard columns={col("backlog", "doing", "done")} cards={cards} ariaLabel="Controlled state demo board" {...handlers} onCardClick={undefined} />
      <p className="status">Your state, live: <code>{cards.length} cards</code> <code>{counts}</code></p>
    </>
  );
}

export function Features() {
  return (
    <section className="sec" id="features" aria-labelledby="features-h">
      <h2 id="features-h">Features</h2>
      <p className="lead">Each walkthrough has a live board you can use and a snippet you can copy. The snippets assume <code>columns</code>, <code>cards</code> and <code>setCards</code> from the quick start.</p>

      <Feature id="dnd" k="a" title="Drag and drop, and keyboard moving">
        <p>Drag a card with the mouse or pen. Without a pointer: Tab to a card, <kbd>Space</kbd> to pick it up, arrow keys to move it (up and down within a column, left and right between columns), <kbd>Space</kbd> or <kbd>Enter</kbd> to drop, <kbd>Esc</kbd> to cancel. Every step is announced to screen readers. Dragging is available only when you pass <code>onCardMove</code>.</p>
        <Stage title="Pick a card up with Space, move it with the arrow keys"><DndDemo /></Stage>
        <CodeBlock code={DND} />
      </Feature>

      <Feature id="add" k="b" title="Adding cards">
        <p>With <code>onCardAdd</code> the board shows a primary <b>+ Add card</b> button at the top right of the toolbar, and <b>+ Add card</b> at the bottom of every column. The toolbar button opens a popover and creates the card in the first column, or in <code>defaultColumnId</code>. The form has: title (required), description, priority, due date, assignee, tags, reminder and starred. Only the fields that were filled in are in the draft.</p>
        <Stage title="Try the top right button, then change defaultColumnId"><AddDemo /></Stage>
        <CodeBlock code={ADD} />
      </Feature>

      <Feature id="edit" k="c" title="Editing cards and onCardUpdate">
        <p>With <code>onCardUpdate</code> every card gets a star toggle and a pencil button. The pencil opens the same form, pre-filled. Save and the star both call <code>onCardUpdate</code> with the whole updated card. Optional fields the user cleared are left out.</p>
        <Stage title="Star a card or edit it, then read the JSON below"><UpdateDemo /></Stage>
        <CodeBlock code={UPDATE} />
      </Feature>

      <Feature id="tags" k="d" title="Tags (labels)">
        <p>In the form, type a tag and press <kbd>Enter</kbd> or <kbd>,</kbd> to add it. <kbd>Backspace</kbd> in an empty box removes the last tag, and tags already used on the board appear as one-click <code>+ tag</code> suggestions. A tag keeps the colour it already has on the board. A new tag gets a stable colour, so the same text always gets the same colour. The result arrives as <code>labels: [{"{ text, color }"}]</code>.</p>
        <Stage title="Add a card with the tag devops: it reuses the blue one"><TagsDemo /></Stage>
        <CodeBlock code={TAGS} />
      </Feature>

      <Feature id="filters" k="e" title="Filters">
        <p>The toolbar has search (title, description, assignee and tags), a priority filter, an assignee filter and a <b>Starred</b> toggle. <b>Clear</b> resets all of them. Filters only hide cards; the <code>index</code> in a move still counts every card in the target column.</p>
        <Stage title="Star a card, then press the Starred toggle"><FiltersDemo /></Stage>
        <CodeBlock code={FILTERS} />
      </Feature>

      <Feature id="reminders" k="f" title="Reminders">
        <p>Give a card <code>reminder: "2026-12-24T09:30"</code> (local time) and it shows a bell chip, amber once the time has passed. <code>onReminderDue(card)</code> is called once per card when its time is reached, including reminders that were already past when the board mounted.</p>
        <ul className="list">
          <li>The board checks on mount and every 15 seconds, so a reminder can fire up to 15 seconds late.</li>
          <li>It works only while the page is open. There is no background or push delivery.</li>
          <li>It fires once for each card id plus reminder value. Editing the reminder re-arms it.</li>
          <li><b>Clear the reminder in your handler</b>, or it fires again after the next page load.</li>
        </ul>
        <Stage title="Set a reminder and wait for the toast"><RemindersDemo /></Stage>
        <CodeBlock code={REMINDERS} />
      </Feature>

      <Feature id="wip" k="g" title="WIP limits and strictLimits">
        <p>Give a column a <code>limit</code> and its header shows <code>n / limit</code> and turns red when it holds more. By default that is only a highlight. Add <code>strictLimits</code> and a move into a full column is rejected.</p>
        <Stage title="Try dragging a card into In progress"><WipDemo /></Stage>
        <CodeBlock code={WIP} />
      </Feature>

      <Feature id="recipe" k="h" title="Controlled state recipe">
        <p>The board never stores your cards. You keep them in state (or Redux, a store, an API) and apply each callback. That also means persistence is yours: save <code>cards</code> wherever you like.</p>
        <Stage title="Every callback wired to useState"><RecipeDemo /></Stage>
        <CodeBlock code={RECIPE} />
      </Feature>
    </section>
  );
}
