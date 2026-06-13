import { useRef, useEffect, useState } from 'react'
import { GROUPS, AGE_LABELS, GENHLTH_LABELS } from '../model.js'
import ResultPanel from './ResultPanel.jsx'

const TOOLTIPS = {
  HighChol: "Have you ever been told by a doctor or healthcare professional that your blood cholesterol is high?",
  CholCheck: "Standard blood test to check cholesterol levels within the past 5 years.",
  Smoker: "Have you smoked at least 100 cigarettes (approx. 5 packs) in your entire life?",
  PhysActivity: "Any exercise or physical activity (like walking, running, cycling) outside of your regular job in the last 30 days.",
  HvyAlcoholConsump: "Heavy drinking means more than 14 drinks/week for men, or more than 7 drinks/week for women.",
  GenHlth: "How you rate your overall health in general (excellent to poor).",
  DiffWalk: "Do you have serious difficulty walking or climbing stairs?",
}

const getDaysQualitative = (days) => {
  if (days === 0) return <span className="qualitative-badge low-intensity">None (0 days)</span>
  if (days <= 7) return <span className="qualitative-badge low-intensity">Occasional ({days} days)</span>
  if (days <= 14) return <span className="qualitative-badge mid-intensity">Frequent ({days} days)</span>
  return <span className="qualitative-badge high-intensity">Severe / Chronic ({days} days)</span>
}

function BmiCalculator({ value, onChange, min, max }) {
  const [open, setOpen] = useState(false)
  const [unit, setUnit] = useState('imperial') // 'imperial' or 'metric'
  
  // States for imperial
  const [feet, setFeet] = useState('5')
  const [inches, setInches] = useState('9')
  const [lbs, setLbs] = useState('160')
  
  // States for metric
  const [cm, setCm] = useState('175')
  const [kg, setKg] = useState('70')

  useEffect(() => {
    const f = parseFloat(feet)
    const inch = parseFloat(inches)
    const wLbs = parseFloat(lbs)
    const hCm = parseFloat(cm)
    const wKg = parseFloat(kg)

    if (unit === 'imperial') {
      if (!isNaN(f) && !isNaN(inch) && !isNaN(wLbs)) {
        const totalInches = (f * 12) + inch
        if (totalInches > 0) {
          const bmi = (wLbs * 703) / (totalInches * totalInches)
          onChange(Math.round(bmi * 10) / 10)
        }
      }
    } else {
      if (!isNaN(hCm) && !isNaN(wKg) && hCm > 0) {
        const bmi = wKg / ((hCm / 100) * (hCm / 100))
        onChange(Math.round(bmi * 10) / 10)
      }
    }
  }, [feet, inches, lbs, cm, kg, unit])

  const handleBlur = (field, val, minVal, maxVal) => {
    if (val === '') return
    const parsed = parseFloat(val)
    if (isNaN(parsed)) return
    const clamped = Math.max(minVal, Math.min(maxVal, parsed))
    if (field === 'feet') setFeet(String(clamped))
    else if (field === 'inches') setInches(String(clamped))
    else if (field === 'lbs') setLbs(String(clamped))
    else if (field === 'cm') setCm(String(clamped))
    else if (field === 'kg') setKg(String(clamped))
  }

  const getBmiClass = (bmi) => {
    const b = parseFloat(bmi)
    if (isNaN(b) || b <= 0) return { label: '—', color: 'var(--ink-faint)' }
    if (b < 18.5) return { label: 'Underweight', color: '#1F9D55' }
    if (b < 25) return { label: 'Normal', color: '#1F9D55' }
    if (b < 30) return { label: 'Overweight', color: '#DD9B2B' }
    return { label: 'Obese', color: '#D24539' }
  }

  const bmiClass = getBmiClass(value)

  return (
    <div className="bmi-wrapper">
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input 
          type="number" 
          value={value} 
          step="0.1"
          onChange={e => onChange(e.target.value)} 
          onBlur={() => {
            if (value === '') return
            const parsed = parseFloat(value)
            if (!isNaN(parsed)) {
              onChange(Math.max(min, Math.min(max, parsed)))
            }
          }}
        />
        <span className="fhint">kg/m²</span>
      </div>
      <button 
        type="button" 
        className="bmi-calc-toggle" 
        onClick={() => setOpen(!open)}
      >
        {open ? 'Hide calculator' : 'Calculate BMI from height/weight'}
      </button>

      {open && (
        <div className="bmi-calc-panel">
          <div className="bmi-calc-unit-row">
            <label>Measurement Unit</label>
            <div className="seg" style={{ width: '120px', margin: 0 }}>
              <button 
                type="button" 
                aria-pressed={unit === 'imperial'} 
                onClick={() => setUnit('imperial')}
                style={{ padding: '4px' }}
              >
                US
              </button>
              <button 
                type="button" 
                aria-pressed={unit === 'metric'} 
                onClick={() => setUnit('metric')}
                style={{ padding: '4px' }}
              >
                Metric
              </button>
            </div>
          </div>

          {unit === 'imperial' ? (
            <div className="bmi-inputs">
              <div className="bmi-input-group">
                <label>Height (Ft)</label>
                <input 
                  type="number" 
                  value={feet} 
                  onChange={e => setFeet(e.target.value)} 
                  onBlur={() => handleBlur('feet', feet, 1, 8)}
                />
              </div>
              <div className="bmi-input-group">
                <label>Height (In)</label>
                <input 
                  type="number" 
                  value={inches} 
                  onChange={e => setInches(e.target.value)} 
                  onBlur={() => handleBlur('inches', inches, 0, 11)}
                />
              </div>
              <div className="bmi-input-group">
                <label>Weight (Lbs)</label>
                <input 
                  type="number" 
                  value={lbs} 
                  onChange={e => setLbs(e.target.value)} 
                  onBlur={() => handleBlur('lbs', lbs, 10, 1000)}
                />
              </div>
            </div>
          ) : (
            <div className="bmi-inputs">
              <div className="bmi-input-group">
                <label>Height (Cm)</label>
                <input 
                  type="number" 
                  value={cm} 
                  onChange={e => setCm(e.target.value)} 
                  onBlur={() => handleBlur('cm', cm, 50, 300)}
                />
              </div>
              <div className="bmi-input-group">
                <label>Weight (Kg)</label>
                <input 
                  type="number" 
                  value={kg} 
                  onChange={e => setKg(e.target.value)} 
                  onBlur={() => handleBlur('kg', kg, 5, 500)}
                />
              </div>
            </div>
          )}

          <div className="bmi-result-row">
            <span className="bmi-result-val">Calculated BMI: <b>{value || '—'}</b></span>
            <span className="bmi-badge" style={{ background: bmiClass.color }}>
              {bmiClass.label}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CheckView({ model, answers, setAnswers, result, onRun, threshold }) {
  const resultRef = useRef(null)
  const justRan = useRef(false)

  useEffect(() => {
    if (justRan.current && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
      justRan.current = false
    }
  }, [result])

  const set = (key, val) => setAnswers(a => ({ ...a, [key]: val === '' ? '' : +val }))

  const renderField = (key) => {
    const m = model.feature_meta[key]
    if (!m) return null
    const val = answers[key]

    if (m.type === 'binary') {
      return (
        <div className="seg" role="group" aria-label={m.label}>
          {Object.entries(m.options).map(([v, lab]) => (
            <button key={v} type="button" aria-pressed={+v === +val} onClick={() => set(key, v)}>{lab}</button>
          ))}
        </div>
      )
    }
    if (m.type === 'ordinal') {
      const labels = key === 'Age' ? AGE_LABELS : key === 'GenHlth' ? GENHLTH_LABELS : null
      const opts = []
      for (let i = m.min; i <= m.max; i++) opts.push(<option key={i} value={i}>{labels ? labels[i] : i}</option>)
      return <select value={val} onChange={e => set(key, e.target.value)}>{opts}</select>
    }
    
    if (key === 'BMI') {
      return (
        <BmiCalculator value={val} onChange={(newVal) => set(key, newVal)} min={m.min} max={m.max} />
      )
    }

    if (key === 'MentHlth' || key === 'PhysHlth') {
      return (
        <div className="days-slider-container">
          <div className="slider-row">
            <input 
              type="range" 
              value={val} 
              min={m.min} 
              max={m.max} 
              step="1"
              onChange={e => set(key, e.target.value)} 
              className="days-slider" 
            />
            <span className="days-count-bubble">{val} {val === 1 ? 'day' : 'days'}</span>
          </div>
          <div className="slider-qualitative">
            {getDaysQualitative(val)}
          </div>
        </div>
      )
    }

    // fallback numeric
    const hint = 'days, 0–30'
    return (
      <>
        <input type="number" value={val} min={m.min} max={m.max} step="1"
               onChange={e => set(key, e.target.value)} />
        <span className="fhint">{hint}</span>
      </>
    )
  }

  const handleRun = () => { justRan.current = true; onRun() }

  return (
    <>
      <section className="card">
        <div className="formhead">
          <h2>Your details</h2>
          <p>Everything stays on this device. Adjust the answers, then check your estimate.</p>
        </div>
        {GROUPS.map(g => (
          <div className="group" key={g.label}>
            <div className="grouplabel">{g.label}</div>
            <div className="fields">
              {g.keys.map(key => (
                model.feature_meta[key] && (
                  <div className="field" key={key}>
                    <label className="flabel">
                      {model.feature_meta[key].label}
                      {TOOLTIPS[key] && (
                        <span className="tooltip-wrapper">
                          <span className="tooltip-trigger" aria-label="More info">?</span>
                          <span className="tooltip-content">{TOOLTIPS[key]}</span>
                        </span>
                      )}
                    </label>
                    {renderField(key)}
                  </div>
                )
              ))}
            </div>
          </div>
        ))}
        <div className="actions">
          <button className="btn" onClick={handleRun}>Check my estimate</button>
        </div>
      </section>

      <div ref={resultRef}>
        {result && <ResultPanel result={result} threshold={threshold} />}
      </div>
    </>
  )
}
