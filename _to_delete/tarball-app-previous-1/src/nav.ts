/** Every top-level page. The sidebar, the command palette and the Overview site map all read this list. */
export interface PageDef { to: string; label: string; group: "Showcase" | "Modules" | "Docs"; desc: string; src: string }

export const PAGES: PageDef[] = [
  { to: "/overview", label: "Overview", group: "Showcase", desc: "Counts and charts for everything documented here", src: "src/pages/Overview.tsx" },
  { to: "/hooks", label: "Hooks", group: "Showcase", desc: "Hook catalog: filter by package and category", src: "src/pages/Catalog.tsx" },
  { to: "/components", label: "Components", group: "Showcase", desc: "Component catalog: free and Pro", src: "src/pages/Catalog.tsx" },
  { to: "/modules/tables", label: "Tables", group: "Modules", desc: "Table and useTable on sample orders", src: "src/pages/modules/Tables.tsx" },
  { to: "/modules/forms", label: "Forms and audit", group: "Modules", desc: "A validated order form with an offline queue and an audit log", src: "src/pages/modules/Forms.tsx" },
  { to: "/modules/calendar", label: "Calendar", group: "Modules", desc: "CalendarPro planner with an agenda list", src: "src/pages/modules/CalendarModule.tsx" },
  { to: "/modules/kanban", label: "Kanban", group: "Modules", desc: "KanbanBoard with moveKanbanCard", src: "src/pages/modules/Kanban.tsx" },
  { to: "/", label: "Home", group: "Docs", desc: "What Hookify is and where to start", src: "src/pages/Home.tsx" },
  { to: "/getting-started", label: "Getting started", group: "Docs", desc: "Install the packages from their tarballs", src: "src/pages/GettingStarted.tsx" },
  { to: "/get-access", label: "Get access", group: "Docs", desc: "How licensed customers receive the Pro packages", src: "src/pages/GetAccess.tsx" },
];
