import { useCallback, useState } from "react";
import { moveKanbanCard, type KanbanBoardProps, type KanbanCard } from "@usedevhooks/ui-pro";
import { useToast } from "@usedevhooks/ui";

export type LogFn = (name: string, detail: string) => void;
type Handlers = Required<Pick<KanbanBoardProps, "onCardMove" | "onCardAdd" | "onCardUpdate" | "onCardDelete" | "onReminderDue" | "onCardClick">>;

/**
 * The controlled-state recipe used by every demo: you own `cards`, the board reports changes.
 * `log` is optional; the playground uses it to print every callback.
 */
export function useBoard(initial: () => KanbanCard[], log?: LogFn): { cards: KanbanCard[]; setCards: React.Dispatch<React.SetStateAction<KanbanCard[]>>; handlers: Handlers } {
  const [cards, setCards] = useState<KanbanCard[]>(initial);
  const { addToast } = useToast();
  const note = useCallback((n: string, d: string) => log?.(n, d), [log]);

  const handlers: Handlers = {
    onCardMove: (move) => { setCards((c) => moveKanbanCard(c, move)); note("onCardMove", `${move.cardId}: ${move.fromColumnId} to ${move.toColumnId}, position ${move.index}`); },
    onCardAdd: (draft) => { setCards((c) => [...c, { id: `k${Date.now()}`, ...draft }]); note("onCardAdd", `"${draft.title}" in ${draft.columnId}`); },
    onCardUpdate: (next) => { setCards((c) => c.map((x) => (x.id === next.id ? next : x))); note("onCardUpdate", `"${next.title}"${next.starred ? " (starred)" : ""}`); },
    onCardDelete: (card) => { setCards((c) => c.filter((x) => x.id !== card.id)); note("onCardDelete", `"${card.title}"`); },
    onCardClick: (card) => note("onCardClick", `"${card.title}"`),
    onReminderDue: (card) => {
      addToast({ type: "info", message: `Reminder: ${card.title}` });
      setCards((c) => c.map((x) => (x.id === card.id ? { ...x, reminder: undefined } : x))); // clear it so it never re-fires after a reload
      note("onReminderDue", `"${card.title}"`);
    },
  };
  return { cards, setCards, handlers };
}
