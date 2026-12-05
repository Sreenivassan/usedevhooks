import { useMemo } from "react";
import { BarChart } from "@usedevhooks/ui";
import { ModuleHeader } from "../../components/ModuleHeader";
import { componentBySlug } from "../../content";
import { Stage } from "../../components/Stage";
import { ORDERS, fmtRs } from "../../demos/data";

const lakh = (n: number) => (n >= 10000000 ? `Rs ${(n / 10000000).toFixed(2)} Cr` : n >= 100000 ? `Rs ${(n / 100000).toFixed(1)} L` : fmtRs(n));
const STATUSES = ["Packed", "In transit", "Delayed", "Delivered"] as const;

export default function Tables() {
  const tableDoc = componentBySlug("Table")!;
  const TableDemo = tableDoc.Demo;
  const UseTableDemo = componentBySlug("useTable")!.Demo;
  const byStatus = useMemo(() => STATUSES.map((s) => {
    const rows = ORDERS.filter((o) => o.status === s);
    return { s, n: rows.length, v: rows.reduce((t, o) => t + o.value, 0) };
  }), []);
  const total = ORDERS.reduce((t, o) => t + o.value, 0);
  const delayed = byStatus.find((x) => x.s === "Delayed")!;

  return (
    <article className="doc wide" aria-labelledby="page-title">
      <ModuleHeader title="Tables" lead="Orders in a searchable, sortable, filterable table, then the same data in your own markup with useTable. The data is a twelve-row sample."
        uses={[{ name: "Table", to: "/components/Table" }, { name: "useTable", to: "/components/useTable" }, { name: "BarChart", to: "/components/BarChart" }]} />
      <div className="tiles" style={{ marginTop: 16 }}>
        <dl className="tile"><dt>Orders</dt><dd className="num">{ORDERS.length}</dd></dl>
        <dl className="tile"><dt>Total value</dt><dd className="num">{fmtRs(total)}</dd></dl>
        <dl className="tile"><dt>Delayed</dt><dd className="num">{delayed.n}<small>{fmtRs(delayed.v)} at risk</small></dd></dl>
        <dl className="tile"><dt>Delivered</dt><dd className="num">{byStatus.find((x) => x.s === "Delivered")!.n}</dd></dl>
      </div>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Stage doc={tableDoc}><TableDemo /></Stage>
        <div className="two-col even">
          <UseTableDemo />
          <section className="panel" aria-label="Value by status">
            <div className="panel-h"><h2 style={{ font: "600 15px/20px var(--font)" }}>Value by status</h2></div>
            <div className="panel-b">
              <BarChart ariaLabel="Order value by status" categories={byStatus.map((x) => x.s)} series={[{ name: "Value", data: byStatus.map((x) => x.v) }]} valueFormat={lakh} height={240} showLegend={false} />
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
