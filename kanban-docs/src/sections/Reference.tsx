import { CodeBlock } from "../components/CodeBlock";
import { Table } from "../components/Table";
import { MOVE_HELPER, TYPES } from "../snippets";

const c = (s: string) => <code>{s}</code>;

export function Api() {
  return (
    <section className="sec" id="api" aria-labelledby="api-h">
      <h2 id="api-h">API reference</h2>
      <p className="lead">Taken from the types in the package you install. Only the props you pass switch a feature on.</p>
      <h3>Props</h3>
      <Table label="KanbanBoard props" head={["Prop", "Type", "Default", "What it does"]} rows={[
        [c("columns"), c("KanbanColumn[]"), "required", "Column list. Each has id, title, optional color and optional limit (WIP limit)."],
        [c("cards"), c("KanbanCard[]"), "required", "All cards. A card's columnId decides where it shows; array order is the order in the column."],
        [c("onCardMove"), c("(move: KanbanMove) => void"), "none", "Drop or keyboard move. Without it cards are not draggable. Apply it with moveKanbanCard."],
        [c("onCardAdd"), c("(draft: KanbanDraft) => void"), "none", "Shows + Add card in every column and a primary + Add card button in the toolbar. Opens the card form."],
        [c("onCardUpdate"), c("(card: KanbanCard) => void"), "none", "Shows a star toggle and an edit button on each card. Receives the whole updated card."],
        [c("onCardDelete"), c("(card: KanbanCard) => void"), "none", "Shows a delete button on each card."],
        [c("onCardClick"), c("(card: KanbanCard) => void"), "none", "Click, or Enter on a focused card."],
        [c("onReminderDue"), c("(card: KanbanCard) => void"), "none", "Called once per card when its reminder time is reached (checked on mount and every 15 s, only while mounted)."],
        [c("strictLimits"), c("boolean"), "false", "Reject moves into a column that already holds its limit."],
        [c("showToolbar"), c("boolean"), "true", "Search, priority, assignee and Starred filters, plus the + Add card button."],
        [c("defaultColumnId"), c("string"), "first column", "Column the toolbar's + Add card button creates in. An unknown id falls back to the first column."],
        [c("emptyText"), c("ReactNode"), '"No cards"', "Shown in an empty column."],
        [c("now"), c("Date"), "current time", "Used to decide overdue and today. Pass a fixed date in tests."],
        [c("locale"), c("string"), "browser locale", "Locale for due dates and reminder times."],
        [c("maxHeight"), c("number"), "grows", "Height in px. The columns scroll inside it."],
        [c("ariaLabel"), c("string"), '"Kanban board"', "Accessible name of the board region."],
        [c("className"), c("string"), "none", "Added to the board's root element. Use it to override the --hkk-* variables."],
      ]} />
      <h3>Types</h3>
      <CodeBlock code={TYPES} title="types" />
      <h3>moveKanbanCard</h3>
      <p>{c("moveKanbanCard(cards, move)")} returns a new array with the card in its new column and position. It does not change the array you pass in. {c("index")} counts every card of the target column, including cards hidden by a filter.</p>
      <CodeBlock code={MOVE_HELPER} />
    </section>
  );
}
