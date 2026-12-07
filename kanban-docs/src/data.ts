import type { KanbanCard, KanbanColumn } from "@usedevhooks/ui-pro";

const pad = (n: number) => String(n).padStart(2, "0");
/** YYYY-MM-DD, `days` from today (local time). */
export const day = (days: number) => {
  const d = new Date(); d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
/** YYYY-MM-DDTHH:mm, `days` from today at hh:mm (local time). */
export const at = (days: number, h: number, m = 0) => `${day(days)}T${pad(h)}:${pad(m)}`;
/** YYYY-MM-DDTHH:mm, `ms` from now (local time, minute precision). */
export const inMs = (ms: number) => {
  const d = new Date(Date.now() + ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
/** Rs with Indian digit grouping: 1250000 -> "Rs 12,50,000". */
export const rs = (n: number) => `Rs ${n.toLocaleString("en-IN")}`;

export const COLUMNS: KanbanColumn[] = [
  { id: "backlog", title: "Backlog", color: "#64748b" },
  { id: "doing", title: "In progress", color: "#2563eb", limit: 3 },
  { id: "review", title: "In review", color: "#d97706" },
  { id: "done", title: "Done", color: "#059669" },
];

const T = {
  devops: { text: "devops", color: "#1d4ed8" },
  mobile: { text: "mobile", color: "#6d28d9" },
  frontend: { text: "frontend", color: "#115e59" },
  security: { text: "security", color: "#b91c1c" },
  cost: { text: "cost", color: "#92400e" },
};

/** Realistic seed cards. Dates are relative to today; one reminder lands about a minute from now. */
export function makeCards(): KanbanCard[] {
  return [
    { id: "c1", columnId: "backlog", title: "Rotate Azure Key Vault secrets", description: "Rotate the API and database secrets, then redeploy the App Services.", priority: "high", assignee: "Meena Kumar", dueDate: day(6), labels: [T.devops, T.security], starred: true },
    { id: "c2", columnId: "backlog", title: "Add dark mode to the Android app", priority: "medium", assignee: "Arun Prakash", dueDate: day(12), labels: [T.mobile] },
    { id: "c3", columnId: "backlog", title: `Renew Azure reservation (${rs(840000)})`, description: "Check the usage report first. Finance needs the purchase order by Friday.", priority: "low", assignee: "Divya Raman", dueDate: day(20), labels: [T.devops, T.cost] },
    { id: "c4", columnId: "doing", title: "Move build pipeline to Azure DevOps YAML", priority: "urgent", assignee: "Karthik Selvam", dueDate: day(0), labels: [T.devops], reminder: inMs(60_000) },
    { id: "c5", columnId: "doing", title: "Fix OTP resend timer on iOS", priority: "high", assignee: "Arun Prakash", dueDate: day(2), labels: [T.mobile] },
    { id: "c6", columnId: "review", title: "Upgrade the storefront to Next.js 15", priority: "medium", assignee: "Divya Raman", dueDate: day(3), labels: [T.frontend], starred: true },
    { id: "c7", columnId: "review", title: "Cache the product list API", priority: "low", assignee: "Karthik Selvam", labels: [T.devops, T.frontend] },
    { id: "c8", columnId: "done", title: "Set up staging slot swap", assignee: "Meena Kumar", dueDate: day(-2), labels: [T.devops] },
    { id: "c9", columnId: "done", title: "Ship Tamil language pack", assignee: "Divya Raman", dueDate: day(-4), labels: [T.frontend, T.mobile] },
  ];
}
