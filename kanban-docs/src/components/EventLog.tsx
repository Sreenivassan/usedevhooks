export type LogEntry = { id: number; at: string; name: string; detail: string };

export function EventLog({ entries, label = "Event log" }: { entries: LogEntry[]; label?: string }) {
  return (
    <div className="evlog-scroll" role="log" aria-label={label} aria-live="polite" tabIndex={0}>
      {entries.length === 0 ? <p className="evlog-empty" style={{ margin: 0 }}>Nothing yet. Use the board above.</p> : (
        <ul className="evlog">
          {entries.map((e) => (
            <li key={e.id}><span className="t">{e.at}</span><span className="n">{e.name}</span><span className="d">{e.detail}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}
