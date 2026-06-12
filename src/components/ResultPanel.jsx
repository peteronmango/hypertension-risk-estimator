import Gauge from './Gauge.jsx'
import { band } from '../model.js'

export default function ResultPanel({ result, threshold }) {
  const { prob, contrib } = result
  const pct = Math.round(prob * 100)
  const b = band(prob)
  const high = prob >= threshold

  const ups = contrib.filter(c => c.v > 0.02).sort((a, b) => b.v - a.v).slice(0, 3)
  const downs = contrib.filter(c => c.v < -0.02).sort((a, b) => a.v - b.v).slice(0, 3)

  const Driver = ({ c, dir }) => (
    <div className="drow">
      <span className={`arrow ${dir}`}>{dir === 'up' ? '▲' : '▼'}</span>
      <span className="dname">{c.label}</span>
    </div>
  )

  return (
    <section className="card">
      <div className="res-top">
        <div className="gaugebox">
          {/* key forces a remount so the needle animation replays each check */}
          <Gauge key={result.ts} prob={prob} />
          <div className="gauge-val" style={{ color: b.color }}>{pct}%</div>
          <div className="gauge-cap">estimated chance</div>
        </div>
        <div className="res-text">
          <span className="band-chip" style={{ background: b.color + '1a', color: b.color }}>
            <span className="dot" style={{ background: b.color }} />{b.word}
          </span>
          <p className="verdict">
            Your answers point toward a <b>{high ? 'higher likelihood' : 'lower likelihood'}</b> of high blood pressure.
          </p>
          <p className="res-sub">
            This estimate reflects how your answers compare with people in the survey — it is not a measurement of your blood pressure.
          </p>
        </div>
      </div>

      {(ups.length > 0 || downs.length > 0) && (
        <div className="drivers">
          <h3>What moved your estimate</h3>
          {ups.map(c => <Driver key={c.name} c={c} dir="up" />)}
          {downs.map(c => <Driver key={c.name} c={c} dir="down" />)}
        </div>
      )}

      <div className="saved">✓ saved to history</div>
    </section>
  )
}
