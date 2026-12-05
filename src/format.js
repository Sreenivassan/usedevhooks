/* Number and date helpers. Indian grouping, Rs, lakh / crore. */
const IN = new Intl.NumberFormat("en-IN");

export const fmtInt = (n) => IN.format(Math.round(n));
export const fmtRs = (n) => `Rs ${fmtInt(n)}`;
export function fmtRsShort(n) {
  if (n >= 1e7) return `Rs ${(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `Rs ${(n / 1e5).toFixed(1)} lakh`;
  return fmtRs(n);
}
export const fmtPct1 = (n) => `${n.toFixed(1)}%`;

export const FORMATTERS = { int: fmtInt, rsShort: fmtRsShort, pct1: fmtPct1 };

/* "3d 16h" style duration from milliseconds. */
export function fmtSpan(ms) {
  const h = Math.floor(Math.abs(ms) / 36e5);
  if (h < 1) return "<1h";
  if (h < 48) return `${h}h`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export function fmtAgo(min) {
  return min < 60 ? `${min}m` : `${Math.floor(min / 60)}h`;
}
export function fmtAgoLong(min) {
  if (min < 60) return `${min} minutes ago`;
  const h = Math.floor(min / 60);
  return `${h} hour${h === 1 ? "" : "s"} ago`;
}

/* Nice axis: returns { max, step } with about n ticks. */
export function niceScale(maxVal, n = 4) {
  const rough = maxVal / n;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const f = rough / pow;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  const step = nice * pow;
  return { step, max: Math.ceil(maxVal / step) * step };
}
