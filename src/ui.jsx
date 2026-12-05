import { useEffect, useRef } from "react";
import { DATA } from "./data.js";

export function Icon({ name, size = 16 }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={DATA.icons[name]} />
    </svg>
  );
}

export function Status({ status }) {
  const s = DATA.statuses[status];
  return (
    <span className="status">
      <i className="dot" data-tone={s.tone} />
      {s.label}
    </span>
  );
}

export function Channel({ channel }) {
  const c = DATA.channels[channel];
  return (
    <span className="status">
      <i className="dot" data-hue={c.hue} />
      {c.label}
    </span>
  );
}

export function Panel({ id, title, count, loading, actions, children, labelledBy }) {
  const hid = `${id}-h`;
  return (
    <section className="panel" id={id} aria-labelledby={hid}>
      <header className="panel-h">
        <h2 id={hid}>{title}</h2>
        {loading ? <span className="sk sk-count" aria-hidden="true" /> : <span className="count num" aria-live="polite">{count}</span>}
        {actions && <div className="panel-a">{actions}</div>}
      </header>
      {children}
    </section>
  );
}

export function Skeleton({ rows = 5, height = 40 }) {
  return (
    <div className="sk-list" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div className="sk-row" key={i} style={{ height }}>
          <span className="sk" style={{ width: `${40 + ((i * 17) % 45)}%` }} />
        </div>
      ))}
    </div>
  );
}

export function ErrorBlock({ title, detail, retry, onRetry }) {
  return (
    <div className="state" role="alert">
      <span className="state-icon state-danger"><Icon name="alert" /></span>
      <p className="state-t">{title}</p>
      <p className="state-d">{detail}</p>
      <button type="button" className="btn hit" onClick={onRetry}><Icon name="refresh" />{retry}</button>
    </div>
  );
}

/* Filter control that carries its own value. Idle: "Status". Set: "Status: Delayed" + ×.
   Menu options show counts against the OTHER active filters; zero stays visible, disabled. */
export function FilterControl({ def, value, valueLabel, options, open, onToggle, onClose, onSelect, onClear }) {
  const menuRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open || !menuRef.current) return;
    const items = [...menuRef.current.querySelectorAll('[role="menuitemradio"]:not(:disabled)')];
    const first = items.find((el) => el.getAttribute("aria-checked") === "true") || items[0];
    if (first) first.focus();
  }, [open]);

  const onMenuKey = (e) => {
    const items = [...menuRef.current.querySelectorAll('[role="menuitemradio"]:not(:disabled)')];
    const i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
    else if (e.key === "Escape") { e.preventDefault(); onClose(); btnRef.current?.focus(); }
    else if (e.key === "Tab") onClose();
  };

  const set = value != null;
  return (
    <div className="fc" data-set={set} data-fc>
      <button
        ref={btnRef}
        type="button"
        className="fc-main hit"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={onToggle}
        onKeyDown={(e) => { if (e.key === "ArrowDown" && !open) { e.preventDefault(); onToggle(); } }}
      >
        <span>{set ? `${def.label}: ${valueLabel}` : def.label}</span>
        {!set && <Icon name="chevron" size={14} />}
      </button>
      {set && (
        <button type="button" className="fc-x hit" aria-label={`Clear ${def.label} filter`} onClick={onClear}>
          <Icon name="x" size={14} />
        </button>
      )}
      {open && (
        <div className="menu" role="menu" aria-label={def.label} ref={menuRef} onKeyDown={onMenuKey}>
          {options.map((o) => (
            <button
              key={o.key}
              type="button"
              role="menuitemradio"
              aria-checked={value === o.key}
              className="mi"
              disabled={o.count === 0}
              aria-label={`${o.label}, ${o.count} ${o.count === 1 ? "result" : "results"}`}
              onClick={() => onSelect(value === o.key ? null : o.key)}
            >
              <span className="mi-check">{value === o.key && <Icon name="check" size={14} />}</span>
              {o.tone && <i className="dot" data-tone={o.tone} />}
              {o.hue && <i className="dot" data-hue={o.hue} />}
              <span className="mi-l">{o.label}</span>
              <span className="mi-n num">{o.count}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
