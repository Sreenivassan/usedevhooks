import { useEffect, useMemo, useRef, useState } from "react";
import { DATA } from "./data.js";
import { FORMATTERS, fmtInt, fmtRs, fmtSpan, fmtAgo, fmtAgoLong } from "./format.js";
import { Bar, Sparkline, StackedBars } from "./charts.jsx";
import { Channel, ErrorBlock, FilterControl, Icon, Panel, Skeleton, Status } from "./ui.jsx";

const { meta, copy } = DATA;
const NOW = new Date(meta.now).getTime();
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ derive */
function useDerived() {
  return useMemo(() => {
    const series = DATA.seriesOrder;
    const dayTotals = DATA.days.map((d) => series.reduce((s, k) => s + d.counts[k], 0));
    const byStatus = Object.fromEntries(series.map((k) => [k, DATA.days.reduce((s, d) => s + d.counts[k], 0)]));
    const total = dayTotals.reduce((a, b) => a + b, 0);
    const carrierOrders = DATA.carriers.reduce((s, c) => s + c.orders, 0);
    const carrierDelayed = DATA.carriers.reduce((s, c) => s + c.delayed, 0);

    const values = {
      orders: total,
      revenue: DATA.days.reduce((s, d) => s + d.revenue, 0),
      onTime: 100 * (1 - carrierDelayed / carrierOrders),
      exceptions: DATA.orders.length,
    };
    const trends = {
      orders: dayTotals,
      revenue: DATA.days.map((d) => d.revenue),
      onTime: DATA.days.map((d, i) => 100 * (1 - d.counts.delayed / dayTotals[i])),
      exceptions: DATA.days.map((d) => d.exceptions),
    };
    const kpis = DATA.kpis.map((k) => {
      const v = values[k.id];
      const p = DATA.prior[k.id];
      const diff = v - p;
      const dir = Math.abs(diff) < 1e-9 ? "flat" : diff > 0 ? "up" : "down";
      const mag = k.delta === "pct" ? `${Math.abs((diff / p) * 100).toFixed(1)}%` : k.delta === "pts" ? `${Math.abs(diff).toFixed(1)} pts` : `${Math.abs(diff)}`;
      const good = dir === "flat" ? null : dir === k.goodWhen;
      return { ...k, value: FORMATTERS[k.format](v), trend: trends[k.id], dir, mag, good };
    });

    const stageCount = { total, shipped: total - byStatus.cancelled, delivered: byStatus.delivered };
    const funnel = DATA.funnel.map((s) => {
      const count = s.derive ? stageCount[s.derive] : s.count;
      return { ...s, count, pct: (count / total) * 100 };
    });

    const carriers = DATA.carriers.map((c) => ({ ...c, onTime: c.orders ? 100 * (1 - c.delayed / c.orders) : null }));
    return { dayTotals, byStatus, total, kpis, funnel, carriers, carrierOrders };
  }, []);
}

/* -------------------------------------------------------------------- app */
export default function App() {
  const d = useDerived();
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute("data-theme") || "dark");
  const [bootLoading, setBootLoading] = useState(true);
  const [preview, setPreview] = useState("live");
  const [filters, setFilters] = useState({ status: null, carrier: null, channel: null });
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "due", dir: "asc" });
  const [openMenu, setOpenMenu] = useState(null);
  const [ordersExpanded, setOrdersExpanded] = useState(false);
  const [activityExpanded, setActivityExpanded] = useState(false);
  const [reviewId, setReviewId] = useState(null);
  const trigger = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("dispatch-theme", theme); } catch (e) { /* storage can be blocked */ }
  }, [theme]);

  useEffect(() => {
    const t = setTimeout(() => setBootLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!openMenu) return undefined;
    const onDown = (e) => { if (!e.target.closest("[data-fc]")) setOpenMenu(null); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [openMenu]);

  const loading = bootLoading || preview === "loading";
  const failing = preview === "error";

  /* ---- orders: filter, counts, sort ---- */
  const q = query.trim().toLowerCase();
  const passes = (o, skip) =>
    (!q || String(o.id).includes(q) || o.customer.toLowerCase().includes(q)) &&
    DATA.filters.every((f) => f.key === skip || filters[f.key] == null || o[f.key] === filters[f.key]);

  const filterOptions = useMemo(
    () =>
      DATA.filters.map((f) => {
        const raw =
          f.source === "carriers"
            ? DATA.carriers.map((c) => ({ key: c.name, label: c.name }))
            : Object.entries(DATA[f.source]).map(([key, v]) => ({ key, label: v.label, tone: v.tone, hue: v.hue }));
        return {
          def: f,
          options: raw.map((o) => ({ ...o, count: DATA.orders.filter((x) => passes(x, f.key) && x[f.key] === o.key).length })),
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters, q]
  );

  const matches = useMemo(() => {
    const rows = DATA.orders.filter((o) => passes(o));
    const dueKey = (o) => (o.due ? new Date(o.due).getTime() : Infinity);
    const get = { id: (o) => o.id, customer: (o) => o.customer.toLowerCase(), value: (o) => o.value, due: dueKey }[sort.key];
    rows.sort((a, b) => {
      const x = get(a), y = get(b);
      if (x === y) return 0;
      if (x === Infinity) return 1; // no due date always last
      if (y === Infinity) return -1;
      return (x < y ? -1 : 1) * (sort.dir === "asc" ? 1 : -1);
    });
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, q, sort]);

  const pageSize = DATA.ordersPageSize;
  const visible = ordersExpanded ? matches : matches.slice(0, pageSize);
  const hidden = matches.length - visible.length;
  const activeBits = [
    ...DATA.filters.filter((f) => filters[f.key] != null).map((f) => `${f.label}: ${labelFor(f, filters[f.key])}`),
    ...(q ? [`“${query.trim()}”`] : []),
  ];
  const anyActive = activeBits.length > 0;
  const clearAll = () => { setFilters({ status: null, carrier: null, channel: null }); setQuery(""); };

  const onSort = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "value" ? "desc" : "asc" }));

  const exportCsv = () => {
    const head = ["Order", "Customer", "Channel", "Carrier", "Status", "Value (Rs)", "Due"];
    const rows = matches.map((o) => [o.id, o.customer, DATA.channels[o.channel].label, o.carrier, DATA.statuses[o.status].label, o.value, o.due || ""]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = copy.panels.orders.fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const activityShown = activityExpanded ? DATA.activity : DATA.activity.slice(0, DATA.activityPageSize);
  const reviewing = DATA.orders.find((o) => o.id === reviewId);

  const goNav = (item) => {
    if (!item.scrollTo) return;
    document.getElementById(item.scrollTo)?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="app">
      <a className="skip" href="#main">{meta.skipLink}</a>

      <nav className="rail" aria-label="Primary">
        <div className="rail-logo" aria-hidden="true">{meta.productInitial}</div>
        {DATA.nav.map((n) => <RailItem key={n.id} item={n} onGo={goNav} />)}
        <div className="rail-spacer" />
        {DATA.navFooter.map((n) => <RailItem key={n.id} item={n} onGo={goNav} />)}
      </nav>

      <div className="shell">
        <header className="topbar">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              {meta.breadcrumb.map((b, i) => (
                <li key={b} aria-current={i === meta.breadcrumb.length - 1 ? "page" : undefined}>{b}</li>
              ))}
            </ol>
          </nav>
          <div className="topbar-r">
            <button type="button" className="icon-btn hit" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? copy.theme.toLight : copy.theme.toDark}>
              <span className="plate"><Icon name={theme === "dark" ? "sun" : "moon"} /></span>
            </button>
            <span className="avatar" role="img" aria-label={`Signed in as ${meta.user.name}`}>{meta.user.initials}</span>
          </div>
        </header>

        <main id="main" className="main" tabIndex={-1}>
          <div className="page-h">
            <h1>{meta.pageTitle}</h1>
            <p className="sub">{meta.periodLabel} · {meta.periodNote} · {meta.updatedLabel}</p>
          </div>

          {/* KPI strip */}
          <ul className="kpis">
            {d.kpis.map((k) => (
              <li className="panel kpi" key={k.id}>
                <div className="kpi-l">{k.label}</div>
                {loading ? (
                  <div className="sk-kpi" role="status" aria-label="Loading"><span className="sk" style={{ width: "60%", height: 28 }} /><span className="sk" style={{ width: "40%", height: 14 }} /></div>
                ) : (
                  <div className="kpi-b">
                    <div>
                      <div className="kpi-v num">{k.value}</div>
                      <div className="kpi-d">
                        <span className="delta num" data-good={k.good === null ? "flat" : k.good ? "good" : "bad"}>
                          <span aria-hidden="true">{k.dir === "up" ? "▲" : k.dir === "down" ? "▼" : "–"}</span> {k.mag}
                          <span className="sr-only"> {k.dir === "flat" ? copy.kpiSr.flat : k.good ? copy.kpiSr.better : copy.kpiSr.worse}</span>
                        </span>
                        <span className="vs">{DATA.vsPriorLabel}</span>
                      </div>
                    </div>
                    <Sparkline values={k.trend} />
                  </div>
                )}
              </li>
            ))}
          </ul>

          <div className="cols">
            <div className="col">
              {/* Orders by day */}
              <Panel id="by-day" title={copy.panels.byDay.title} count={`${fmtInt(d.total)} ${copy.panels.byDay.countUnit}`} loading={loading}>
                {loading ? <div className="panel-b"><Skeleton rows={8} height={40} /></div> : failing ? (
                  <ErrorBlock title={`${copy.error.title} ${copy.panels.byDay.title.toLowerCase()}`} detail={copy.error.detail} retry={copy.error.retry} onRetry={() => setPreview("live")} />
                ) : (
                  <div className="panel-b">
                    <ul className="legend">
                      {DATA.seriesOrder.map((k) => (
                        <li key={k} className="status"><i className="dot" data-tone={DATA.statuses[k].tone} />{DATA.statuses[k].label}<span className="num legend-n" data-zero={d.byStatus[k] === 0}>{fmtInt(d.byStatus[k])}</span></li>
                      ))}
                    </ul>
                    <StackedBars days={DATA.days} series={DATA.seriesOrder} statuses={DATA.statuses} totalLabel={copy.tooltip.total} ariaLabel={copy.panels.byDay.title} />
                    <p className="note">{copy.panels.byDay.note}</p>
                  </div>
                )}
              </Panel>

              {/* Open exceptions */}
              <Panel
                id="needs-attention"
                title={copy.panels.orders.title}
                count={`${matches.length} of ${DATA.orders.length} ${copy.panels.orders.countUnit}`}
                loading={loading}
                actions={!loading && (
                  <button type="button" className="btn hit" onClick={exportCsv} disabled={matches.length === 0}>
                    <Icon name="download" />{matches.length === 0 ? copy.panels.orders.exportNone : copy.panels.orders.export}
                  </button>
                )}
              >
                {loading ? <div className="panel-b"><Skeleton rows={9} /></div> : (
                  <>
                    <div className="toolbar">
                      <label className="search">
                        <Icon name="search" />
                        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.panels.orders.searchPlaceholder} aria-label={copy.panels.orders.searchLabel} />
                      </label>
                      {filterOptions.map(({ def, options }) => (
                        <FilterControl
                          key={def.key}
                          def={def}
                          value={filters[def.key]}
                          valueLabel={filters[def.key] != null ? labelFor(def, filters[def.key]) : ""}
                          options={options}
                          open={openMenu === def.key}
                          onToggle={() => setOpenMenu(openMenu === def.key ? null : def.key)}
                          onClose={() => setOpenMenu(null)}
                          onSelect={(v) => { setFilters({ ...filters, [def.key]: v }); setOpenMenu(null); }}
                          onClear={() => setFilters({ ...filters, [def.key]: null })}
                        />
                      ))}
                      {anyActive && <button type="button" className="btn-text hit" onClick={clearAll}>{copy.panels.orders.clear}</button>}
                    </div>

                    {matches.length === 0 ? (
                      <div className="state">
                        <span className="state-icon"><Icon name="inbox" /></span>
                        <p className="state-t">{copy.empty.title}</p>
                        <p className="state-d">{activeBits.join(" · ")}</p>
                        <p className="state-d">{copy.empty.hint}</p>
                        <button type="button" className="btn hit" onClick={clearAll}>{copy.panels.orders.clear}</button>
                      </div>
                    ) : (
                      <div className="tablewrap" role="region" aria-label={copy.panels.orders.title} tabIndex={0}>
                        <table className="tbl">
                          <thead>
                            <tr>
                              <SortTh id="id" label={copy.columns.order} sort={sort} onSort={onSort} />
                              <SortTh id="customer" label={copy.columns.customer} sort={sort} onSort={onSort} />
                              <th scope="col">{copy.columns.carrier}</th>
                              <th scope="col">{copy.columns.status}</th>
                              <SortTh id="value" label={copy.columns.value} sort={sort} onSort={onSort} align="right" />
                              <SortTh id="due" label={copy.columns.due} sort={sort} onSort={onSort} />
                              <th scope="col"><span className="sr-only">Action</span></th>
                            </tr>
                          </thead>
                          <tbody>
                            {visible.map((o) => (
                              <tr key={o.id}>
                                <td className="num">#{o.id}</td>
                                <td className="cell-cust">
                                  <span className="cust" title={o.customer}>{o.customer}</span>
                                  <span className="detail"><Channel channel={o.channel} /></span>
                                </td>
                                <td>{o.carrier}</td>
                                <td><Status status={o.status} /></td>
                                <td className="num right">{fmtRs(o.value)}</td>
                                <td className="num"><DueCell due={o.due} /></td>
                                <td className="right">
                                  {o.lockedBy ? (
                                    <button type="button" className="row-act is-locked hit" aria-disabled="true" aria-label={`Review unavailable. ${copy.row.lockedPrefix} ${o.lockedBy}`} title={`${copy.row.lockedPrefix} ${o.lockedBy}`}>
                                      <Icon name="lock" size={14} />{o.lockedBy}
                                    </button>
                                  ) : (
                                    <button type="button" className="row-act hit" aria-label={`${copy.row.review} order ${o.id}`} onClick={(e) => { trigger.current = e.currentTarget; setReviewId(o.id); }}>
                                      {copy.row.review}
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {matches.length > pageSize && (
                      <div className="panel-f">
                        <button type="button" className="btn-text hit" onClick={() => setOrdersExpanded(!ordersExpanded)} aria-expanded={ordersExpanded}>
                          {ordersExpanded ? copy.panels.orders.showLess : `${copy.panels.orders.showMore} ${hidden} ${copy.panels.orders.more}`}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </Panel>
            </div>

            <div className="col">
              {/* Stages */}
              <Panel id="stages" title={copy.panels.funnel.title} count={`${fmtInt(d.total)} ${copy.panels.funnel.countUnit}`} loading={loading}>
                {loading ? <div className="panel-b"><Skeleton rows={5} height={40} /></div> : (
                  <ul className="rows">
                    {d.funnel.map((s) => (
                      <li className="row-s" key={s.id}>
                        <span className="row-s-l">{s.label}</span>
                        <Bar pct={s.pct} />
                        <span className="row-s-n num">{fmtInt(s.count)}</span>
                        <span className="row-s-p num">{Math.round(s.pct)}%</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              {/* Carriers */}
              <Panel id="carriers" title={copy.panels.carriers.title} count={`${d.carriers.length} ${copy.panels.carriers.countUnit}`} loading={loading}>
                {loading ? <div className="panel-b"><Skeleton rows={5} height={40} /></div> : (
                  <>
                    <div className="rows-h">
                      <span>{copy.panels.carriers.onTimeHead} · {copy.panels.carriers.target} {DATA.onTimeTarget}%</span>
                      <span>{copy.panels.carriers.lateHead}</span>
                    </div>
                    <ul className="rows">
                      {d.carriers.map((c) => (
                        <li className="row-c" key={c.id}>
                          <span className="row-c-name" title={c.name}>{c.name}</span>
                          {c.onTime === null ? (
                            <span className="row-c-none">{copy.panels.carriers.noShipments}</span>
                          ) : (
                            <>
                              <Bar pct={c.onTime} target={DATA.onTimeTarget} />
                              <span className="row-c-p num">{c.onTime.toFixed(1)}%</span>
                            </>
                          )}
                          <span className="row-c-n num" data-zero={c.delayed === 0}>{c.delayed}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </Panel>

              {/* Activity */}
              <Panel id="activity" title={copy.panels.activity.title} count={`${activityShown.length} of ${DATA.activity.length} ${copy.panels.activity.countUnit}`} loading={loading}>
                {loading ? <div className="panel-b"><Skeleton rows={6} /></div> : failing ? (
                  <ErrorBlock title={`${copy.error.title} ${copy.panels.activity.title.toLowerCase()}`} detail={copy.error.detail} retry={copy.error.retry} onRetry={() => setPreview("live")} />
                ) : (
                  <>
                    <ul className="rows feed">
                      {activityShown.map((a, i) => (
                        <li className="row-a" key={i}>
                          <i className="dot" data-hue={DATA.channels[a.channel].hue} title={DATA.channels[a.channel].label} />
                          <span className="sr-only">{DATA.channels[a.channel].label}: </span>
                          <span className="row-a-t" title={a.text}>{a.text}</span>
                          <time className="row-a-time num" title={fmtAgoLong(a.ago)}>{fmtAgo(a.ago)}</time>
                        </li>
                      ))}
                    </ul>
                    <div className="panel-f">
                      <button type="button" className="btn-text hit" onClick={() => setActivityExpanded(!activityExpanded)} aria-expanded={activityExpanded}>
                        {activityExpanded ? copy.panels.activity.showLess : `${copy.panels.activity.showMore} ${DATA.activity.length - activityShown.length} ${copy.panels.activity.more}`}
                      </button>
                    </div>
                  </>
                )}
              </Panel>
            </div>
          </div>

          <div className="preview" role="group" aria-label={copy.preview.label}>
            <span className="preview-l">{copy.preview.label}</span>
            {["live", "loading", "error"].map((k) => (
              <button key={k} type="button" className="seg-btn hit" aria-pressed={preview === k} onClick={() => setPreview(k)}>{copy.preview[k]}</button>
            ))}
          </div>
        </main>
      </div>

      {reviewing && <Drawer order={reviewing} onClose={() => { setReviewId(null); trigger.current?.focus(); }} />}
    </div>
  );
}

/* --------------------------------------------------------------- helpers */
function labelFor(def, key) {
  if (def.source === "carriers") return key;
  return DATA[def.source][key].label;
}

function RailItem({ item, onGo }) {
  const disabled = !!item.disabledReason;
  return (
    <button
      type="button"
      className="rail-btn has-tip"
      data-tip={disabled ? item.disabledReason : item.label}
      aria-label={disabled ? `${item.label}. ${item.disabledReason}` : item.label}
      aria-current={item.current ? "page" : undefined}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onGo(item)}
    >
      <span className="plate"><Icon name={item.icon} /></span>
    </button>
  );
}

function SortTh({ id, label, sort, onSort, align }) {
  const on = sort.key === id;
  return (
    <th scope="col" aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={align === "right" ? "right" : undefined}>
      <button type="button" className="th-sort hit" onClick={() => onSort(id)}>
        {label}
        <span className="sa" data-on={on}><Icon name={on && sort.dir === "desc" ? "sortDown" : "sortUp"} size={12} /></span>
      </button>
    </th>
  );
}

function DueCell({ due }) {
  if (!due) return <span className="muted-dash" aria-label="No due date">{copy.row.none}</span>;
  const diff = new Date(due).getTime() - NOW;
  const late = diff < 0;
  return late ? (
    <span className="due-late">{fmtSpan(diff)} {copy.row.overdue}</span>
  ) : (
    <span>{copy.row.dueIn} {fmtSpan(diff)}</span>
  );
}

function Drawer({ order, onClose }) {
  const ref = useRef(null);
  const f = copy.drawer.fields;
  useEffect(() => {
    ref.current?.querySelector("button")?.focus();
  }, []);
  const onKey = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab") return;
    const els = [...ref.current.querySelectorAll("button")];
    if (!els.length) return;
    const first = els[0], last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-t" ref={ref} onKeyDown={onKey}>
        <header className="drawer-h">
          <div>
            <h2 id="drawer-t">Order #{order.id}</h2>
            <Status status={order.status} />
          </div>
          <button type="button" className="icon-btn hit" onClick={onClose} aria-label={copy.drawer.close}><span className="plate"><Icon name="x" /></span></button>
        </header>
        <section className="drawer-s" aria-labelledby="d-sum">
          <h3 id="d-sum">{copy.drawer.summary}</h3>
          <dl className="kv">
            <dt>{f.customer}</dt><dd>{order.customer}</dd>
            <dt>{f.channel}</dt><dd><Channel channel={order.channel} /></dd>
            <dt>{f.carrier}</dt><dd>{order.carrier}</dd>
            <dt>{f.value}</dt><dd className="num">{fmtRs(order.value)}</dd>
            <dt>{f.due}</dt><dd className="num"><DueCell due={order.due} /></dd>
          </dl>
        </section>
        <section className="drawer-s" aria-labelledby="d-issue">
          <h3 id="d-issue">{copy.drawer.issue}</h3>
          <p className="issue">{order.note}</p>
        </section>
        <section className="drawer-s" aria-labelledby="d-tl">
          <h3 id="d-tl">{copy.drawer.timeline}<span className="count num">{order.events.length} {copy.drawer.events}</span></h3>
          <ol className="tl">
            {order.events.map((e) => (
              <li key={e.label}><span className="tl-l">{e.label}</span><span className="tl-t num">{e.at}</span></li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  );
}
