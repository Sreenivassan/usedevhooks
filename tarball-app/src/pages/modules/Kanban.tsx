import { useState } from "react";
import { KanbanBoard, moveKanbanCard, type KanbanCard, type KanbanMove } from "@usedevhooks/ui-pro";
import { useToast } from "@usedevhooks/ui";
import { ModuleHeader } from "../../components/ModuleHeader";
import { Log, useLog } from "../../demos/kit";
import { CARD_VALUE, KANBAN_COLUMNS, fmtRs, makeCards } from "../../demos/data";

export default function Kanban() {
  const [cards, setCards] = useState<KanbanCard[]>(makeCards);
  const [strict, setStrict] = useState(false);
  const { lines, push } = useLog(12);
  const { addToast } = useToast();
  const title = (id: string) => KANBAN_COLUMNS.find((c) => c.id === id)?.title ?? id;

  const move = (m: KanbanMove) => {
    setCards((c) => moveKanbanCard(c, m));
    const card = cards.find((c) => c.id === m.cardId);
    push(`${card?.title ?? m.cardId}: ${title(m.fromColumnId)} to ${title(m.toColumnId)}`);
    if (m.fromColumnId !== m.toColumnId) addToast({ type: "info", message: `${card?.title ?? m.cardId} moved to ${title(m.toColumnId)}` });
  };

  return (
    <article className="doc wide" aria-labelledby="page-title">
      <ModuleHeader title="Kanban" lead="A dispatch pipeline. Drag a card, or focus it and press Space, then use the arrow keys. Edit or star a card, or set a reminder. Packing has a limit of three cards."
        uses={[{ name: "KanbanBoard", to: "/components/KanbanBoard" }, { name: "Toast", to: "/components/Toast" }]} />
      <div className="tiles" style={{ marginTop: 16 }}>
        {KANBAN_COLUMNS.map((c) => {
          const here = cards.filter((x) => x.columnId === c.id);
          return (
            <dl className="tile" key={c.id}>
              <dt>{c.title}{c.limit ? ` (limit ${c.limit})` : ""}</dt>
              <dd className="num">{here.length}<small>{fmtRs(here.reduce((t, x) => t + (CARD_VALUE[x.id] ?? 0), 0))}</small></dd>
            </dl>
          );
        })}
      </div>
      <label className="row" style={{ gap: 8, marginBottom: 12 }}>
        <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
        <span>strictLimits: reject moves into a full column</span>
      </label>
      <h2 className="sr-only">Board</h2>
      <KanbanBoard
        columns={KANBAN_COLUMNS} cards={cards} strictLimits={strict} onCardMove={move}
        onCardAdd={(draft) => { const id = `n${Date.now()}`; CARD_VALUE[id] = 0; setCards((c) => [...c, { ...draft, id }]); push(`added "${draft.title}" to ${title(draft.columnId)}`); }}
        onCardUpdate={(card) => { setCards((c) => c.map((x) => (x.id === card.id ? card : x))); push(`updated ${card.title}${card.starred ? " (starred)" : ""}`); }}
        onReminderDue={(card) => { addToast({ type: "info", message: `Reminder: ${card.title}` }); push(`reminder due: ${card.title}`); setCards((c) => c.map((x) => (x.id === card.id ? { ...x, reminder: undefined } : x))); }}
        onCardDelete={(card) => { setCards((c) => c.filter((x) => x.id !== card.id)); push(`deleted ${card.title}`); }}
        onCardClick={(card) => push(`opened ${card.title}`)}
      />
      <section className="panel" aria-label="Move history" style={{ marginTop: 16 }}>
        <div className="panel-h"><h2 style={{ font: "600 15px/20px var(--font)" }}>Move history</h2><span className="count num" style={{ marginLeft: "auto" }}>{lines.length}</span></div>
        <div className="panel-b"><Log lines={lines} label="Move history" /></div>
      </section>
    </article>
  );
}
