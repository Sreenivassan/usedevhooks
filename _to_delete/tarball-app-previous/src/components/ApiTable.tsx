import { Inline } from "./Inline";
import type { ApiTable as ApiTableT } from "../types";

export function ApiTable({ table }: { table: ApiTableT }) {
  const hasDefault = table.rows.some((r) => r.default !== undefined);
  const n = table.rows.length;
  return (
    <div className="panel" style={{ marginBottom: 12 }}>
      <div className="panel-h">
        <h3>{table.title}</h3>
        <span className="count num">{n} {n === 1 ? "row" : "rows"}</span>
      </div>
      <div className="table-wrap" role="region" aria-label={`${table.title} table`} tabIndex={0}>
        <table className="api">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Type</th>
              {hasDefault && <th scope="col">Default</th>}
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r.name}>
                <td><span className="name">{r.name}</span>{r.required && <span className="req">required</span>}</td>
                <td><span className="t">{r.type}</span></td>
                {hasDefault && <td className="num">{r.default ?? "—"}</td>}
                <td><Inline text={r.desc} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && <p style={{ margin: 0, padding: "12px 16px", borderTop: "1px solid var(--line)", color: "var(--ink2)", fontSize: 13 }}><Inline text={table.note} /></p>}
    </div>
  );
}
