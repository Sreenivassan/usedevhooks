import { useLayoutEffect, useRef, useState } from "react";
import { fmtInt, niceScale } from "./format.js";

export function useWidth(ref) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setW(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

/* Stacked columns: one per day, one segment per status. Hand-drawn SVG. */
export function StackedBars({ days, series, statuses, totalLabel, ariaLabel }) {
  const ref = useRef(null);
  const w = useWidth(ref);
  const [active, setActive] = useState(null);
  const H = 232;
  const m = { t: 8, r: 8, b: 28, l: 40 };
  const totals = days.map((d) => series.reduce((s, k) => s + d.counts[k], 0));
  const { max, step } = niceScale(Math.max(...totals), 4);
  const iw = Math.max(0, w - m.l - m.r);
  const ih = H - m.t - m.b;
  const band = iw / days.length;
  const bw = Math.min(44, band * 0.56);
  const yOf = (v) => m.t + ih - (v / max) * ih;
  const ticks = [];
  for (let v = 0; v <= max + 0.001; v += step) ticks.push(v);
  const cx = (i) => m.l + band * (i + 0.5);

  return (
    <div className="chart" ref={ref} style={{ height: H }}>
      {w > 0 && (
        <svg width={w} height={H} role="group" aria-label={ariaLabel}>
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid" x1={m.l} x2={w - m.r} y1={yOf(t)} y2={yOf(t)} />
              <text className="axis" x={m.l - 8} y={yOf(t)} textAnchor="end" dominantBaseline="middle">
                {fmtInt(t)}
              </text>
            </g>
          ))}
          {active !== null && (
            <rect className="col-hl" x={m.l + band * active + 2} y={m.t} width={band - 4} height={ih} />
          )}
          {days.map((d, i) => {
            let acc = 0;
            return (
              <g key={d.key}>
                {series.map((k) => {
                  const v = d.counts[k];
                  if (!v) return null;
                  const h = (v / max) * ih;
                  const y = yOf(acc + v);
                  acc += v;
                  return (
                    <rect key={k} className="seg" data-tone={statuses[k].tone} x={cx(i) - bw / 2} y={y} width={bw} height={h} />
                  );
                })}
                <text className={"axis" + (d.today ? " axis-strong" : "")} x={cx(i)} y={H - 8} textAnchor="middle">
                  {d.label}
                </text>
              </g>
            );
          })}
          {days.map((d, i) => (
            <rect
              key={d.key}
              className="col-hit"
              x={m.l + band * i}
              y={0}
              width={band}
              height={H}
              tabIndex={0}
              role="img"
              aria-label={`${d.long}: ${fmtInt(totals[i])} orders. ${series.map((k) => `${statuses[k].label} ${fmtInt(d.counts[k])}`).join(", ")}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            />
          ))}
        </svg>
      )}
      {active !== null && w > 0 && (
        <div
          className="tt"
          style={cx(active) < w / 2 ? { left: cx(active) + bw / 2 + 10, top: 8 } : { right: w - cx(active) + bw / 2 + 10, top: 8 }}
          aria-hidden="true"
        >
          <div className="tt-h">{days[active].long}</div>
          {[...series].reverse().map((k) => (
            <div className="tt-r" key={k}>
              <span className="status"><i className="dot" data-tone={statuses[k].tone} />{statuses[k].label}</span>
              <span className="num">{fmtInt(days[active].counts[k])}</span>
            </div>
          ))}
          <div className="tt-r tt-total">
            <span>{totalLabel}</span>
            <span className="num">{fmtInt(totals[active])}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* 7-point sparkline. Decorative: the figure beside it carries the meaning. */
export function Sparkline({ values, width = 88, height = 28 }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;
  const pts = values.map((v, i) => [pad + (i / (values.length - 1)) * (width - pad * 2), pad + (1 - (v - min) / span) * (height - pad * 2)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
  const last = pts[pts.length - 1];
  return (
    <svg className="spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={d} />
      <circle cx={last[0]} cy={last[1]} r="2.5" />
    </svg>
  );
}

/* Horizontal bar. pct 0-100. Optional target tick. */
export function Bar({ pct, target, height = 8 }) {
  return (
    <svg className="bar" width="100%" height={height} aria-hidden="true">
      <rect className="bar-track" x="0" y="0" width="100%" height={height} rx="2" />
      <rect className="bar-fill" x="0" y="0" width={`${Math.max(0, Math.min(100, pct))}%`} height={height} rx="2" />
      {target != null && <rect className="bar-target" x={`${target}%`} y="-2" width="2" height={height + 4} />}
    </svg>
  );
}
