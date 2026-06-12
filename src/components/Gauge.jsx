import { band } from '../model.js'

export default function Gauge({ prob }) {
  const cx = 115, cy = 120, r = 92, w = 15
  const pt = (t, rad) => {
    const a = Math.PI - Math.PI * t
    return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]
  }
  let track = 'M'
  for (let i = 0; i <= 60; i++) {
    const [x, y] = pt(i / 60, r)
    track += ` ${x.toFixed(1)},${y.toFixed(1)}` + (i === 0 ? ' L' : '')
  }
  const [nx, ny] = pt(prob, r - 6)
  const b = band(prob)

  return (
    <svg viewBox="0 0 230 150" width="230" height="150" role="img" aria-label="Risk gauge">
      <defs>
        <linearGradient id="gaugeGrad" x1={cx - r} y1="0" x2={cx + r} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1F9D55" />
          <stop offset=".5" stopColor="#DD9B2B" />
          <stop offset="1" stopColor="#D24539" />
        </linearGradient>
      </defs>
      <path d={track} fill="none" stroke="#E3E9EF" strokeWidth={w + 2} strokeLinecap="round" />
      <path d={track} fill="none" stroke="url(#gaugeGrad)" strokeWidth={w} strokeLinecap="round" />
      <line className="needle" x1={cx} y1={cy} x2={nx.toFixed(1)} y2={ny.toFixed(1)}
            stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6.5" fill="var(--ink)" />
      <circle cx={cx} cy={cy} r="3" fill={b.color} />
    </svg>
  )
}
