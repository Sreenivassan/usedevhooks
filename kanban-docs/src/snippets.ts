// Every snippet shown on the page lives here, so the copy buttons and the typecheck script see the same text.

export const PKG_JSON = `{
  "dependencies": {
    "@usedevhooks/hooks": "file:../artifacts/usedevhooks-hooks-1.0.0.tgz",
    "@usedevhooks/hooks-pro": "file:../artifacts/usedevhooks-hooks-pro-1.0.0.tgz",
    "@usedevhooks/icons": "file:../artifacts/usedevhooks-icons-1.0.0.tgz",
    "@usedevhooks/soixa": "file:../artifacts/usedevhooks-soixa-1.0.0.tgz",
    "@usedevhooks/ui": "file:../artifacts/usedevhooks-ui-1.0.0.tgz",
    "@usedevhooks/ui-pro": "file:../artifacts/usedevhooks-ui-pro-1.0.0.tgz",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "overrides": {
    "@usedevhooks/hooks": "file:../artifacts/usedevhooks-hooks-1.0.0.tgz",
    "@usedevhooks/hooks-pro": "file:../artifacts/usedevhooks-hooks-pro-1.0.0.tgz",
    "@usedevhooks/icons": "file:../artifacts/usedevhooks-icons-1.0.0.tgz",
    "@usedevhooks/soixa": "file:../artifacts/usedevhooks-soixa-1.0.0.tgz",
    "@usedevhooks/ui": "file:../artifacts/usedevhooks-ui-1.0.0.tgz"
  }
}`;

export const INSTALL_CMD = `# the six .tgz files go in ../artifacts, next to your project folder
npm install --no-audit --no-fund`;

export const STYLES_IMPORT = `// once, in your app entry (main.tsx)
import "@usedevhooks/ui/styles";
import "@usedevhooks/ui-pro/styles";`;

export const REFRESH_CMD = `# after you receive a new .tgz, replace it in ../artifacts and run:
rm -rf node_modules/@usedevhooks
npm install --no-package-lock --no-audit --no-fund`;

export const QUICK = `import { useState } from "react";
import { KanbanBoard, moveKanbanCard, type KanbanCard } from "@usedevhooks/ui-pro";

const columns = [
  { id: "todo", title: "To do" },
  { id: "done", title: "Done" },
];

export function Board() {
  const [cards, setCards] = useState<KanbanCard[]>([
    { id: "1", columnId: "todo", title: "Write the spec", priority: "high" },
    { id: "2", columnId: "todo", title: "Review the pipeline" },
    { id: "3", columnId: "done", title: "Set up staging" },
  ]);

  return (
    <KanbanBoard
      columns={columns}
      cards={cards}
      onCardMove={(move) =>
        setCards((c) => moveKanbanCard(c, move))
      }
    />
  );
}`;

export const DND = `<KanbanBoard
  columns={columns}
  cards={cards}
  onCardMove={(move) => {
    // move = { cardId, fromColumnId, toColumnId, index }
    setCards((c) => moveKanbanCard(c, move));
  }}
/>`;

export const ADD = `<KanbanBoard
  columns={columns}              // first column is "Backlog"
  cards={cards}
  defaultColumnId="backlog"      // optional, the toolbar button's column (default: first column)
  onCardAdd={(draft) =>
    // draft = { columnId, title, description?, assignee?, priority?, labels?, dueDate?, reminder?, starred? }
    setCards((c) => [...c, { id: crypto.randomUUID(), ...draft }])
  }
/>`;

export const UPDATE = `<KanbanBoard
  columns={columns}
  cards={cards}
  onCardUpdate={(next) =>
    // next is the WHOLE card (same id and columnId). Replace the old one.
    setCards((c) => c.map((x) => (x.id === next.id ? next : x)))
  }
/>`;

export const TAGS = `// A tag is { text, color }. A tag typed in the form reuses the colour it already has on the board.
const cards: KanbanCard[] = [
  { id: "1", columnId: "todo", title: "Rotate secrets", labels: [{ text: "devops", color: "#2563eb" }] },
];

// The form hands you labels already coloured:
onCardAdd={(draft) => setCards((c) => [...c, { id: crypto.randomUUID(), ...draft }])}
// draft.labels -> [{ text: "devops", color: "#2563eb" }, { text: "urgent", color: "#c026d3" }]`;

export const FILTERS = `// Nothing to wire up: the toolbar is on by default.
<KanbanBoard columns={columns} cards={cards} onCardMove={...} />

// Hide it when you build your own filters:
<KanbanBoard columns={columns} cards={cards} showToolbar={false} />`;

export const REMINDERS = `import { useToast } from "@usedevhooks/ui";

const { addToast } = useToast();

<KanbanBoard
  columns={columns}
  cards={cards}
  onReminderDue={(card) => {
    addToast({ type: "info", message: \`Reminder: \${card.title}\` });
    // clear it, or it fires again after the next page load
    setCards((c) => c.map((x) => (x.id === card.id ? { ...x, reminder: undefined } : x)));
  }}
/>`;

export const WIP = `const columns = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress", limit: 2 },   // WIP limit
  { id: "done", title: "Done" },
];

// Default: the header turns red above the limit, moves still work.
// strictLimits: a move into a full column is rejected.
<KanbanBoard columns={columns} cards={cards} strictLimits onCardMove={...} />`;

export const RECIPE = `import { useState } from "react";
import { KanbanBoard, moveKanbanCard, type KanbanCard } from "@usedevhooks/ui-pro";

export function Board({ initial }: { initial: KanbanCard[] }) {
  const [cards, setCards] = useState(initial);   // you own the state; save it wherever you like

  return (
    <KanbanBoard
      columns={columns}
      cards={cards}
      onCardMove={(move) => setCards((c) => moveKanbanCard(c, move))}
      onCardAdd={(draft) => setCards((c) => [...c, { id: crypto.randomUUID(), ...draft }])}
      onCardUpdate={(next) => setCards((c) => c.map((x) => (x.id === next.id ? next : x)))}
      onCardDelete={(card) => setCards((c) => c.filter((x) => x.id !== card.id))}
    />
  );
}`;

export const MOVE_HELPER = `import { moveKanbanCard, type KanbanMove } from "@usedevhooks/ui-pro";

// Pure function: returns a new array, never mutates.
const next = moveKanbanCard(cards, { cardId: "3", fromColumnId: "todo", toColumnId: "done", index: 0 } satisfies KanbanMove);

// Or send the move to your own API and skip the helper:
onCardMove={(move) => api.moveCard(move)}`;

export const TYPES = `type KanbanPriority = "low" | "medium" | "high" | "urgent";

interface KanbanLabel { text: string; color?: string }

interface KanbanColumn {
  id: string;
  title: string;
  color?: string;   // header dot
  limit?: number;   // WIP limit
}

interface KanbanCard {
  id: string;
  columnId: string;
  title: string;
  description?: string;
  labels?: KanbanLabel[];
  assignee?: string;           // shown as initials
  priority?: KanbanPriority;
  dueDate?: string;            // "YYYY-MM-DD"
  reminder?: string;           // local "YYYY-MM-DDTHH:mm"
  starred?: boolean;
}

interface KanbanMove {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  index: number;               // final position among ALL cards of the target column (0 = top)
}

// What the form collects. Only the fields the user filled in are present, so { id, ...draft } is a full card.
interface KanbanDraft {
  columnId: string;
  title: string;
  description?: string;
  assignee?: string;
  priority?: KanbanPriority;
  labels?: KanbanLabel[];
  dueDate?: string;
  reminder?: string;
  starred?: boolean;
}`;

export const SSR = `"use client";   // first line of the file that renders the board (Next.js App Router)

import { KanbanBoard } from "@usedevhooks/ui-pro";`;

export const THEME_CSS = `/* The package defines --hkk-* on .hk-kanban itself, so put your overrides on the same element.
   Pass the class through the className prop. Setting them on a parent element does nothing. */
.hk-kanban.kb-emerald {
  --hkk-accent: #047857;   /* buttons, focus ring, drop target */
  --hkk-ink: #064e3b;      /* text */
  --hkk-muted: #4b6b61;    /* secondary text */
  --hkk-surface: #ffffff;  /* cards */
  --hkk-column: #ecf7f2;   /* column background */
  --hkk-edge: #cfe7dd;     /* borders */
  --hkk-danger: #dc2626;   /* over the WIP limit, overdue */
  --hkk-warn: #d97706;     /* due today, reminder passed */
  --hkk-ok: #047857;
}`;

export const THEME_TSX = `<KanbanBoard className="kb-emerald" columns={columns} cards={cards} />`;

export const DARK_FORM_CSS = `/* On a dark board, keep the card form light: it is made of the shared light form components. */
.hk-kanban.kb-dark .hk-kanban-form {
  --hkk-surface: #ffffff; --hkk-ink: #1f2a44; --hkk-muted: #4b5568; --hkk-edge: #d5dbe8;
  background: #ffffff; color: #1f2a44;
}`;
