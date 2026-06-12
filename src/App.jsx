import { useState, useEffect } from 'react'
import { EMBEDDED_MODEL, DEFAULTS, predict, band } from './model.js'
import CheckView from './components/CheckView.jsx'
import HistoryView from './components/HistoryView.jsx'
import AboutView from './components/AboutView.jsx'

const HKEY = 'pressurecheck.history.v1'
const loadHistory = () => { try { return JSON.parse(localStorage.getItem(HKEY)) || [] } catch { return [] } }

const TABS = [
  { id: 'check', label: 'Check' },
  { id: 'history', label: 'History' },
  { id: 'about', label: 'About' },
]

export default function App() {
  const [model, setModel] = useState(EMBEDDED_MODEL)
  const [view, setView] = useState('check')
  const [answers, setAnswers] = useState({ ...DEFAULTS })
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState(loadHistory)
  const [theme, setTheme] = useState(() => localStorage.getItem('pressurecheck.theme') || 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pressurecheck.theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  // Prefer a served model.json (so retraining needs no code change); fall back to embedded.
  useEffect(() => {
    fetch('./model.json', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(j => { if (j && j.feature_order && j.coef) setModel(j) })
      .catch(() => {})
  }, [])

  const persist = (next) => { setHistory(next); localStorage.setItem(HKEY, JSON.stringify(next)) }

  const runCheck = () => {
    // clamp numeric inputs to valid ranges
    const clamped = { ...answers }
    for (const k of ['BMI', 'MentHlth', 'PhysHlth']) {
      const m = model.feature_meta[k]
      let v = +clamped[k]
      if (Number.isNaN(v)) v = DEFAULTS[k]
      clamped[k] = Math.max(m.min, Math.min(m.max, v))
    }
    setAnswers(clamped)
    const r = predict(model, clamped)
    const res = { ...r, ts: Date.now() }
    setResult(res)
    persist([{ ts: res.ts, prob: res.prob, band: band(res.prob).word, inputs: clamped }, ...history].slice(0, 100))
  }

  const deleteItem = (ts) => persist(history.filter(i => i.ts !== ts))
  const clearAll = () => { if (confirm('Delete all saved readings?')) persist([]) }

  return (
    <>
      <div className="wrap">
        <header className="top">
          <div className="brandrow">
            <div className="brand-title">
              <svg className="pulse" viewBox="0 0 46 30" aria-hidden="true">
                <path d="M1 16 H12 L15 16 L18 7 L23 23 L27 16 L30 16 L33 12 L36 16 H45" />
              </svg>
              <div>
                <div className="eyebrow">Hypertension risk estimator</div>
                <div className="wordmark">Pressure&nbsp;Check</div>
              </div>
            </div>
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
          <p className="tagline">
            Answer a few everyday questions and get an estimated likelihood of high blood pressure,
            from a model trained on national health-survey data.
          </p>
        </header>

        <div className="tabs" role="tablist">
          {TABS.map(t => (
            <button key={t.id} className="tab" role="tab" aria-selected={view === t.id}
                    onClick={() => setView(t.id)}>{t.label}</button>
          ))}
        </div>

        <main>
          {view === 'check' && (
            <CheckView model={model} answers={answers} setAnswers={setAnswers}
                       result={result} onRun={runCheck} threshold={model.threshold} />
          )}
          {view === 'history' && (
            <HistoryView history={history} onDelete={deleteItem} onClear={clearAll} />
          )}
          {view === 'about' && <AboutView model={model} />}
        </main>
      </div>

      <div className="disclaimer">
        <div className="wrap">
          <svg className="warn-ico" width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.5l6.5 11.5h-13L8 1.5z" fill="none" stroke="#FFD96B" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M8 6v3.6M8 11.2v.1" stroke="#FFD96B" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <div>
            <b>This is an estimate, not a diagnosis.</b> It comes from population survey data and does not
            measure your blood pressure. Only a reading taken by a healthcare professional can diagnose hypertension.
          </div>
        </div>
      </div>
    </>
  )
}
