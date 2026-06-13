import { band } from '../model.js'

function fmtDate(ts) {
  const d = new Date(ts)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    + ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export default function HistoryView({ history, onDelete, onClear }) {
  if (!history.length) {
    return (
      <section className="card">
        <div className="h-empty">
          <div className="big">No readings yet</div>
          Run your first check and your estimates will collect here so you can watch them over time.
        </div>
      </section>
    )
  }

  return (
    <section className="card">
      <div className="h-list">
        {history.map((it, i) => {
          const b = band(it.prob)
          const prev = history[i + 1]
          const delta = prev ? Math.round((it.prob - prev.prob) * 100) : null
          return (
            <div className="h-item" key={it.ts}>
              <div className="h-pct" style={{ color: b.color }}>{Math.round(it.prob * 100)}%</div>
              <div className="h-meta">
                <div className="h-when">{fmtDate(it.ts)}</div>
                <div className="h-band">{it.band}</div>
              </div>
              {delta !== null && (
                <div className="h-delta" style={{ color: delta > 0 ? 'var(--high)' : delta < 0 ? 'var(--low)' : 'var(--ink-faint)' }}>
                  {delta > 0 ? `▲ +${delta}%` : delta < 0 ? `▼ ${delta}%` : '— no change'}
                </div>
              )}
              <button className="x" aria-label="Delete" onClick={() => onDelete(it.ts)}>×</button>
            </div>
          )
        })}
      </div>
      <div className="h-bar">
        <span>{history.length} reading{history.length > 1 ? 's' : ''} stored on this device</span>
        <button className="btn ghost" onClick={onClear}>Clear all</button>
      </div>
    </section>
  )
}
