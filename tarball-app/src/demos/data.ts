/** Sample data shared by the component demos and the module pages. Amounts are whole rupees. */
import type { CalendarProEvent, KanbanCard, KanbanColumn } from "@usedevhooks/ui-pro";
export { fmtRs } from "./kit";

export type OrderStatus = "Packed" | "In transit" | "Delayed" | "Delivered";
export interface Order {
  id: string;
  customer: string;
  city: string;
  status: OrderStatus;
  courier: string;
  channel: string;
  eta: string;
  value: number;
}

export const ORDERS: Order[] = [
  { id: "PKG-4819", customer: "Meenakshi Traders", city: "Madurai", status: "Delayed", courier: "SwiftEx", channel: "Dealer", eta: "4 Dec", value: 1250000 },
  { id: "PKG-4818", customer: "Kovai Textiles", city: "Coimbatore", status: "In transit", courier: "RoadRun", channel: "Dealer", eta: "6 Dec", value: 248000 },
  { id: "PKG-4817", customer: "Sundar Electronics", city: "Chennai", status: "Delivered", courier: "SwiftEx", channel: "Web", eta: "2 Dec", value: 38900 },
  { id: "PKG-4816", customer: "Annapoorna Foods", city: "Salem", status: "Delayed", courier: "SwiftEx", channel: "Dealer", eta: "6 Dec", value: 874000 },
  { id: "PKG-4815", customer: "Lakshmi Jewellers", city: "Tiruchirappalli", status: "Packed", courier: "AeroPost", channel: "Store", eta: "8 Dec", value: 3150000 },
  { id: "PKG-4814", customer: "Pondy Hardware", city: "Puducherry", status: "In transit", courier: "RoadRun", channel: "Web", eta: "7 Dec", value: 96500 },
  { id: "PKG-4813", customer: "Nellai Stores", city: "Tirunelveli", status: "Delivered", courier: "AeroPost", channel: "Store", eta: "1 Dec", value: 152000 },
  { id: "PKG-4812", customer: "Vellore Agencies", city: "Vellore", status: "In transit", courier: "SwiftEx", channel: "Dealer", eta: "5 Dec", value: 520000 },
  { id: "PKG-4811", customer: "Erode Spinners", city: "Erode", status: "Packed", courier: "RoadRun", channel: "Dealer", eta: "9 Dec", value: 2250000 },
  { id: "PKG-4810", customer: "Thanjai Books", city: "Thanjavur", status: "Delivered", courier: "AeroPost", channel: "Web", eta: "30 Nov", value: 12400 },
  { id: "PKG-4809", customer: "Kanyakumari Marine", city: "Nagercoil", status: "Delayed", courier: "RoadRun", channel: "Store", eta: "5 Dec", value: 460000 },
  { id: "PKG-4808", customer: "Hosur Auto Parts", city: "Hosur", status: "In transit", courier: "SwiftEx", channel: "Dealer", eta: "7 Dec", value: 1875000 },
];

/** Local YYYY-MM-DD for "today + n days". */
export const isoDay = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** ISO date-time for today + n days at hh:mm local. */
export const isoAt = (offset: number, hh: number, mm = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset); d.setHours(hh, mm, 0, 0);
  return d.toISOString();
};

/* ---- CalendarPro sample meetings, relative to today so the page is never empty ---- */
export function makeMeetings(): CalendarProEvent[] {
  const m = (id: number, day: number, h: number, mins: number, title: string, category: string, status: CalendarProEvent["status"], mine: boolean, attendees: string[], location: string | null = null): CalendarProEvent => ({
    id, title, startsAt: isoAt(day, h), endsAt: isoAt(day, h, mins), category, status, organiser: mine ? "Meena Kumar" : attendees[0] ?? "Ravi", attendees: mine ? attendees : ["Meena Kumar", ...attendees.slice(1)], mine, location,
  });
  return [
    m(1, 0, 10, 60, "Dealer review: Madurai", "Review", "CONFIRMED", true, ["Ravi Shankar", "Anitha"], "Room 2"),
    m(2, 0, 11, 30, "Courier SLA call", "Meeting", "TENTATIVE", false, ["Karthik", "Meena Kumar"], "Zoom"),
    m(3, 0, 15, 45, "Pack plan: Erode Spinners", "Meeting", "CONFIRMED", true, ["Anitha"], "Warehouse"),
    m(4, 1, 9, 90, "Onboarding: new packers", "Training", "CONFIRMED", true, ["Ravi Shankar", "Divya", "Suresh"], "Training room"),
    m(5, 1, 14, 60, "Customer visit: Kovai Textiles", "Engagement", "CONFIRMED", true, ["Karthik"], "Coimbatore"),
    m(6, 2, 10, 30, "Delayed orders stand-up", "Meeting", "RESCHEDULED", true, ["Anitha", "Divya"], null),
    m(7, 3, 16, 60, "Quarter close: dispatch numbers", "Review", "TENTATIVE", false, ["Ravi Shankar"], "Head office"),
    m(8, 5, 11, 60, "Vendor call: AeroPost", "Engagement", "CANCELLED", true, ["Suresh"], "Zoom"),
  ];
}

/* ---- Kanban sample board: the dispatch pipeline ---- */
export const KANBAN_COLUMNS: KanbanColumn[] = [
  { id: "new", title: "New orders", color: "#3b82f6" },
  { id: "packing", title: "Packing", color: "#f59e0b", limit: 3 },
  { id: "dispatched", title: "Dispatched", color: "#8b5cf6" },
  { id: "delivered", title: "Delivered", color: "#10b981" },
];
/** Order value per card id, for the column totals. */
export const CARD_VALUE: Record<string, number> = {};
/** Cards that start starred, and cards with a reminder tomorrow at 10:00 (local). */
const STARRED = new Set(["k1", "k3"]);
const REMIND: Record<string, () => string> = { k5: () => `${isoDay(1)}T10:00` };
export function makeCards(): KanbanCard[] {
  const c = (id: string, columnId: string, title: string, rs: number, assignee: string, priority: KanbanCard["priority"], due: number, labels: string[] = []): KanbanCard => (CARD_VALUE[id] = rs, {
    id, columnId, title, description: `Order value ${new Intl.NumberFormat("en-IN").format(rs).replace(/^/, "Rs ")}`, assignee, priority, dueDate: isoDay(due), labels: labels.map((text) => ({ text })),
    ...(STARRED.has(id) ? { starred: true } : {}), ...(REMIND[id] ? { reminder: REMIND[id]() } : {}),
  });
  return [
    c("k1", "new", "PKG-4820 Meenakshi Traders", 1250000, "Anitha", "urgent", 1, ["Dealer"]),
    c("k2", "new", "PKG-4821 Sundar Electronics", 38900, "Divya", "low", 4, ["Web"]),
    c("k3", "new", "PKG-4822 Lakshmi Jewellers", 3150000, "Suresh", "high", 2, ["Store", "Insured"]),
    c("k4", "packing", "PKG-4818 Kovai Textiles", 248000, "Anitha", "medium", 0, ["Dealer"]),
    c("k5", "packing", "PKG-4816 Annapoorna Foods", 874000, "Karthik", "high", -1, ["Dealer", "Cold chain"]),
    c("k6", "dispatched", "PKG-4812 Vellore Agencies", 520000, "Suresh", "medium", 2, ["Dealer"]),
    c("k7", "dispatched", "PKG-4808 Hosur Auto Parts", 1875000, "Divya", "high", 3, ["Dealer"]),
    c("k8", "delivered", "PKG-4813 Nellai Stores", 152000, "Karthik", "low", -3, ["Store"]),
    c("k9", "delivered", "PKG-4810 Thanjai Books", 12400, "Divya", "low", -5, ["Web"]),
  ];
}
