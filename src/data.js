/* ==========================================================================
   DATA — the single content object for the whole screen.
   Change a row here and the screen changes. Nothing below this file's
   exports is hardcoded in markup: labels, copy, nav, registries, numbers.

   Registries (statuses, channels) map a key to a tone / hue NAME.
   Adding a channel is one data row + (if the hue is new) one CSS hue token.
   ========================================================================== */

export const DATA = {
  meta: {
    product: "Dispatch",
    productInitial: "D",
    now: "2026-12-05T10:52:00+05:30",
    updatedLabel: "Updated 10:52",
    breadcrumb: ["Fulfilment", "Overview"],
    pageTitle: "Overview",
    periodLabel: "29 Nov – 5 Dec 2026",
    periodNote: "Last 7 days · today is partial",
    user: { name: "Priya Nair", initials: "PN" },
    skipLink: "Skip to content",
  },

  /* 16×16 stroke icons, 1.5px, round caps. Paths only. */
  icons: {
    grid: "M2.5 2.5h4.5v4.5H2.5zM9 2.5h4.5v4.5H9zM2.5 9h4.5v4.5H2.5zM9 9h4.5v4.5H9z",
    box: "M8 1.8l5.5 3v6.4L8 14.2l-5.5-3V4.8zM2.7 4.9L8 7.8l5.3-2.9M8 7.8v6.2",
    truck: "M1.5 4h8v6.5h-8zM9.5 6.5h2.8l2.2 2.2v1.8H9.5zM3.3 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0M10.3 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0",
    warehouse: "M1.8 6.5L8 2.5l6.2 4v7H1.8zM5 13.5v-4h6v4",
    returns: "M6 3.5L3 6.5l3 3M3 6.5h6.5a3.5 3.5 0 010 7H7",
    billing: "M2.5 3.5h11v9h-11zM2.5 6.5h11M5 10h2.5",
    settings: "M2.5 5h6M11.5 5h2M2.5 11h2M7.5 11h6M9 3.2v3.6M6 9.2v3.6",
    sun: "M8 5a3 3 0 100 6 3 3 0 000-6zM8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1",
    moon: "M13.5 9.5A5.5 5.5 0 116.5 2.5a4.5 4.5 0 007 7z",
    search: "M7 11.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM10.5 10.5l3.5 3.5",
    x: "M4 4l8 8M12 4l-8 8",
    check: "M3.5 8.5l3 3 6-6.5",
    download: "M8 2.5v8M4.7 7.5L8 10.8l3.3-3.3M2.5 13.5h11",
    lock: "M4.5 7.5h7v6h-7zM6 7.5V5.5a2 2 0 014 0v2",
    chevron: "M4 6l4 4 4-4",
    alert: "M8 2L14.5 13.5h-13zM8 6.5v3.2M8 11.6v.01",
    refresh: "M13 4.5v3h-3M3 11.5v-3h3M12.2 7A4.5 4.5 0 004.3 5M3.8 9a4.5 4.5 0 007.9 2",
    sortUp: "M8 12.5v-9M4.5 7L8 3.5 11.5 7",
    sortDown: "M8 3.5v9M4.5 9L8 12.5 11.5 9",
    inbox: "M2.5 9.5l1.5-6h8l1.5 6v4h-11zM2.5 9.5h3.5l.5 1.5h3l.5-1.5h3.5",
  },

  nav: [
    { id: "overview", label: "Overview", icon: "grid", current: true },
    { id: "orders", label: "Orders", icon: "box", scrollTo: "needs-attention" },
    { id: "shipments", label: "Shipments", icon: "truck", disabledReason: "Shipments isn't part of this pass" },
    { id: "warehouse", label: "Warehouse", icon: "warehouse", disabledReason: "Warehouse isn't part of this pass" },
    { id: "returns", label: "Returns", icon: "returns", disabledReason: "Returns isn't part of this pass" },
    { id: "billing", label: "Billing", icon: "billing", disabledReason: "Billing isn't part of this pass" },
  ],
  navFooter: [{ id: "settings", label: "Settings", icon: "settings", disabledReason: "Settings isn't part of this pass" }],

  /* ---- Registries: key → tone / hue NAME. Colours live in CSS, keyed by name. ---- */
  statuses: {
    delivered: { label: "Delivered", tone: "ok" },
    transit: { label: "In transit", tone: "info" },
    delayed: { label: "Delayed", tone: "warn" },
    failed: { label: "Failed", tone: "danger" },
    cancelled: { label: "Cancelled", tone: "neutral" },
  },
  channels: {
    web: { label: "Web store", hue: "teal" },
    marketplace: { label: "Marketplace", hue: "violet" },
    b2b: { label: "B2B", hue: "fuchsia" },
    export: { label: "Export", hue: "sky" },
    retail: { label: "Retail pickup", hue: "stone" },
  },

  /* ---- Orders per day, split by status. Today (last row) is partial. ---- */
  days: [
    { key: "d1", label: "Sun 29", long: "Sunday 29 Nov", counts: { delivered: 112, transit: 58, delayed: 11, failed: 3, cancelled: 4 }, revenue: 440000, exceptions: 8 },
    { key: "d2", label: "Mon 30", long: "Monday 30 Nov", counts: { delivered: 156, transit: 90, delayed: 17, failed: 4, cancelled: 7 }, revenue: 650000, exceptions: 10 },
    { key: "d3", label: "Tue 1", long: "Tuesday 1 Dec", counts: { delivered: 168, transit: 84, delayed: 22, failed: 6, cancelled: 6 }, revenue: 690000, exceptions: 9 },
    { key: "d4", label: "Wed 2", long: "Wednesday 2 Dec", counts: { delivered: 161, transit: 96, delayed: 24, failed: 5, cancelled: 9 }, revenue: 710000, exceptions: 12 },
    { key: "d5", label: "Thu 3", long: "Thursday 3 Dec", counts: { delivered: 149, transit: 101, delayed: 19, failed: 7, cancelled: 5 }, revenue: 670000, exceptions: 11 },
    { key: "d6", label: "Fri 4", long: "Friday 4 Dec", counts: { delivered: 138, transit: 112, delayed: 26, failed: 4, cancelled: 8 }, revenue: 680000, exceptions: 12 },
    { key: "d7", label: "Today", long: "Saturday 5 Dec · until 10:52", today: true, counts: { delivered: 41, transit: 83, delayed: 9, failed: 2, cancelled: 3 }, revenue: 330000, exceptions: 14 },
  ],
  seriesOrder: ["delivered", "transit", "delayed", "failed", "cancelled"],

  /* ---- Previous 7 days, for deltas ---- */
  prior: { orders: 1634, revenue: 3940000, onTime: 91.6, exceptions: 11 },

  kpis: [
    { id: "orders", label: "Orders placed", unit: "orders", format: "int", delta: "pct", goodWhen: "up" },
    { id: "revenue", label: "Revenue", unit: "booked", format: "rsShort", delta: "pct", goodWhen: "up" },
    { id: "onTime", label: "On-time rate", unit: "of shipments", format: "pct1", delta: "pts", goodWhen: "up" },
    { id: "exceptions", label: "Open exceptions", unit: "orders", format: "int", delta: "abs", goodWhen: "down" },
  ],
  vsPriorLabel: "vs prior 7 days",

  /* ---- Stages. null count = derived from the day rows. ---- */
  funnel: [
    { id: "placed", label: "Placed", derive: "total" },
    { id: "picked", label: "Picked", count: 1731 },
    { id: "packed", label: "Packed", count: 1719 },
    { id: "shipped", label: "Shipped", derive: "shipped" },
    { id: "delivered", label: "Delivered", derive: "delivered" },
  ],

  /* ---- Carriers. onTime% is derived: 1 − delayed / orders. ---- */
  carriers: [
    { id: "blueline", name: "BlueLine", orders: 540, delayed: 28 },
    { id: "swiftpost", name: "SwiftPost", orders: 410, delayed: 32 },
    { id: "meridian", name: "Meridian Express", orders: 330, delayed: 36 },
    { id: "kitecargo", name: "KiteCargo", orders: 260, delayed: 2 },
    { id: "northgate", name: "Northgate", orders: 210, delayed: 30 },
    { id: "coastal", name: "Coastal Freight", orders: 0, delayed: 0 },
  ],
  onTimeTarget: 90,

  /* ---- Open exceptions ---- */
  orders: [
    { id: 48091, customer: "Kovai Textiles", channel: "b2b", carrier: "Meridian Express", status: "delayed", value: 248000, due: "2026-12-01T18:00:00+05:30",
      note: "Consignment held at the Coimbatore hub. Invoice and e-way bill totals don't match, so the carrier won't release it.",
      events: [{ label: "Placed", at: "28 Nov, 11:20" }, { label: "Shipped", at: "29 Nov, 16:05" }, { label: "Held at hub", at: "1 Dec, 09:40" }] },
    { id: 48104, customer: "Anitha Raman", channel: "web", carrier: "BlueLine", status: "delayed", value: 3290, due: "2026-12-03T20:00:00+05:30",
      note: "Linehaul vehicle breakdown on the Chennai–Madurai route. Carrier has not given a new date.",
      events: [{ label: "Placed", at: "30 Nov, 08:12" }, { label: "Shipped", at: "1 Dec, 18:30" }, { label: "Marked delayed", at: "5 Dec, 10:41" }] },
    { id: 48117, customer: "Meenakshi Stores", channel: "b2b", carrier: "Northgate", status: "delayed", value: 86500, due: "2026-12-02T12:00:00+05:30",
      note: "Consignee requested a different delivery window; carrier rescheduled twice.",
      events: [{ label: "Placed", at: "27 Nov, 14:02" }, { label: "Shipped", at: "28 Nov, 17:45" }, { label: "Rescheduled", at: "3 Dec, 12:15" }] },
    { id: 48123, customer: "Rahul Verma", channel: "marketplace", carrier: "SwiftPost", status: "failed", value: 1850, due: "2026-12-04T18:00:00+05:30",
      note: "Two delivery attempts failed. Phone number on the marketplace order is unreachable.",
      events: [{ label: "Placed", at: "1 Dec, 20:48" }, { label: "Out for delivery", at: "4 Dec, 09:10" }, { label: "Attempt 2 failed", at: "5 Dec, 10:33" }] },
    { id: 48129, customer: "Greenleaf Organics", channel: "export", carrier: "KiteCargo", status: "transit", value: 412000, due: "2026-12-05T16:00:00+05:30",
      note: "Export documents cleared this morning. Cut-off for the evening flight is 16:00.",
      events: [{ label: "Placed", at: "2 Dec, 10:30" }, { label: "Documents filed", at: "4 Dec, 15:20" }, { label: "Cleared", at: "5 Dec, 08:05" }] },
    { id: 48136, customer: "Dr. S. Balaji", channel: "web", carrier: "BlueLine", status: "transit", value: 12400, due: "2026-12-05T20:00:00+05:30",
      note: "Out for delivery. Flagged because the previous parcel to this address was returned.",
      events: [{ label: "Placed", at: "3 Dec, 12:44" }, { label: "Shipped", at: "4 Dec, 19:00" }, { label: "Out for delivery", at: "5 Dec, 07:55" }] },
    { id: 48142, customer: "Lakshmi Traders", channel: "b2b", carrier: "Northgate", status: "delayed", value: 54200, due: "2026-12-04T10:00:00+05:30", lockedBy: "Meera K.",
      note: "Linehaul delay on the Hosur route. Meera K. is already speaking to the carrier.",
      events: [{ label: "Placed", at: "29 Nov, 09:30" }, { label: "Shipped", at: "30 Nov, 18:10" }, { label: "Review started", at: "5 Dec, 10:11" }] },
    { id: 48150, customer: "Farhan Sheikh", channel: "marketplace", carrier: "SwiftPost", status: "delayed", value: 6590, due: "2026-12-03T14:00:00+05:30",
      note: "Parcel scanned at the wrong sorting centre and is being re-routed.",
      events: [{ label: "Placed", at: "29 Nov, 21:15" }, { label: "Mis-sorted", at: "2 Dec, 06:40" }, { label: "Re-routed", at: "4 Dec, 11:20" }] },
    { id: 48158, customer: "Nova Pharma", channel: "b2b", carrier: "Meridian Express", status: "failed", value: 138000, due: "2026-12-04T09:00:00+05:30",
      note: "Consignee premises closed on delivery. Cold-chain contents, so time-sensitive.",
      events: [{ label: "Placed", at: "1 Dec, 16:00" }, { label: "Out for delivery", at: "4 Dec, 06:30" }, { label: "Delivery failed", at: "4 Dec, 09:20" }] },
    { id: 48163, customer: "Arun Kumar", channel: "web", carrier: "BlueLine", status: "cancelled", value: 2740, due: null,
      note: "Cancelled by the customer after dispatch. Return-to-origin in progress; refund not yet issued.",
      events: [{ label: "Placed", at: "2 Dec, 13:05" }, { label: "Shipped", at: "3 Dec, 17:50" }, { label: "Cancelled", at: "4 Dec, 22:14" }] },
    { id: 48171, customer: "Sundar Electronics", channel: "marketplace", carrier: "Northgate", status: "delayed", value: 38900, due: "2026-12-02T17:00:00+05:30",
      note: "Carrier flagged a damaged outer carton and is waiting for a photo confirmation.",
      events: [{ label: "Placed", at: "28 Nov, 10:10" }, { label: "Shipped", at: "29 Nov, 19:25" }, { label: "Damage flagged", at: "3 Dec, 14:40" }] },
    { id: 48178, customer: "Priya Iyer", channel: "web", carrier: "SwiftPost", status: "transit", value: 5480, due: "2026-12-06T12:00:00+05:30",
      note: "On schedule, but the destination pincode had two failed deliveries this week.",
      events: [{ label: "Placed", at: "4 Dec, 18:20" }, { label: "Shipped", at: "5 Dec, 06:10" }, { label: "At destination hub", at: "5 Dec, 09:45" }] },
    { id: 48185, customer: "Chola Hardware", channel: "b2b", carrier: "Meridian Express", status: "failed", value: 72600, due: "2026-12-03T11:00:00+05:30",
      note: "Delivery failed: address incomplete. Customer has been asked for a landmark.",
      events: [{ label: "Placed", at: "29 Nov, 12:35" }, { label: "Out for delivery", at: "3 Dec, 08:00" }, { label: "Delivery failed", at: "3 Dec, 11:50" }] },
    { id: 48192, customer: "Thomas George", channel: "export", carrier: "KiteCargo", status: "cancelled", value: 189000, due: null,
      note: "Buyer cancelled before the booking was confirmed. Refund has been queued.",
      events: [{ label: "Placed", at: "3 Dec, 09:00" }, { label: "Cancelled", at: "4 Dec, 16:30" }, { label: "Refund queued", at: "4 Dec, 16:32" }] },
  ],
  ordersPageSize: 8,

  /* ---- Filters: option lists come from the registries above ---- */
  filters: [
    { key: "status", label: "Status", source: "statuses", swatch: "tone" },
    { key: "carrier", label: "Carrier", source: "carriers", swatch: null },
    { key: "channel", label: "Channel", source: "channels", swatch: "hue" },
  ],

  /* ---- Recent activity: minutes ago ---- */
  activity: [
    { channel: "b2b", text: "Order 48091 held at Coimbatore hub by Meridian Express", ago: 4 },
    { channel: "web", text: "Order 48104 marked delayed by BlueLine", ago: 11 },
    { channel: "marketplace", text: "Delivery attempt failed for order 48123", ago: 19 },
    { channel: "export", text: "Order 48129 cleared export documentation", ago: 34 },
    { channel: "b2b", text: "Meera K. started reviewing order 48142", ago: 41 },
    { channel: "web", text: "Order 48163 cancelled by the customer", ago: 58 },
    { channel: "marketplace", text: "SwiftPost picked up 62 parcels at Chennai hub", ago: 75 },
    { channel: "b2b", text: "Order 48158 delivery failed: consignee closed", ago: 96 },
    { channel: "web", text: "BlueLine delivered 41 orders in Salem", ago: 120 },
    { channel: "export", text: "Order 48192 cancelled, refund queued", ago: 142 },
    { channel: "b2b", text: "Northgate reported a linehaul delay on the Hosur route", ago: 175 },
    { channel: "marketplace", text: "Order 48150 marked delayed by SwiftPost", ago: 203 },
    { channel: "web", text: "Order 48136 out for delivery", ago: 240 },
    { channel: "b2b", text: "Order 48185 delivery failed: address incomplete", ago: 280 },
    { channel: "marketplace", text: "Order 48171 marked delayed by Northgate", ago: 315 },
    { channel: "web", text: "Batch B-3412 released to BlueLine", ago: 360 },
    { channel: "export", text: "KiteCargo confirmed booking for 2 pallets", ago: 410 },
    { channel: "b2b", text: "Order 48117 marked delayed by Northgate", ago: 470 },
  ],
  activityPageSize: 6,

  /* ---- Copy ---- */
  copy: {
    panels: {
      byDay: { title: "Orders by day", countUnit: "orders", note: "Today is partial, counted until 10:52." },
      funnel: { title: "Fulfilment stages", countUnit: "orders", dropLabel: "of placed" },
      carriers: { title: "Carrier performance", countUnit: "carriers", target: "Target", onTimeHead: "On time", lateHead: "Late", noShipments: "No shipments this week" },
      orders: { title: "Open exceptions", countUnit: "orders", searchPlaceholder: "Search order or customer", searchLabel: "Search orders", clear: "Clear filters", clearOne: "Clear", more: "more", showMore: "Show", showLess: "Show fewer", export: "Export CSV", exportNone: "Nothing to export", fileName: "open-exceptions.csv" },
      activity: { title: "Recent activity", countUnit: "events", more: "more", showMore: "Show", showLess: "Show fewer" },
    },
    columns: { order: "Order", customer: "Customer", carrier: "Carrier", status: "Status", value: "Value", due: "Due" },
    row: { review: "Review", lockedPrefix: "Being reviewed by", overdue: "overdue", dueIn: "in", none: "—" },
    empty: { title: "No orders match", withFilters: "Nothing matches", hint: "Loosen a filter or clear the search." },
    error: { title: "Couldn't load", detail: "The request timed out (504). Your data is safe.", retry: "Retry" },
    drawer: { close: "Close", summary: "Summary", issue: "What's wrong", timeline: "Timeline", events: "events", fields: { customer: "Customer", channel: "Channel", carrier: "Carrier", value: "Value", due: "Due" } },
    tooltip: { total: "Total" },
    preview: { label: "Preview state", live: "Live", loading: "Loading", error: "Error" },
    theme: { toLight: "Switch to light theme", toDark: "Switch to dark theme" },
    kpiSr: { better: "better", worse: "worse", flat: "no change" },
  },
};
