# Pressure Check — hypertension risk estimator (React + Vite)

A React app that estimates the **likelihood of high blood pressure** from everyday answers (age, BMI, general health, a few lifestyle habits), using a logistic-regression model trained on real national health-survey data.

It runs entirely in the browser — no server, no accounts, no data leaves the device. Check history is saved in the browser's local storage.

---

## Run it

You'll need [Node.js](https://nodejs.org) (v18+).

```bash
cd hypertension-predictor      # this folder
npm install
npm run dev                    # opens http://localhost:5173
```

Build for production / deploy:
```bash
npm run build                  # outputs to dist/
npm run preview                # serve the build locally to check it
```
`dist/` is fully static — drop it on Vercel, Netlify, or GitHub Pages for a live link.

---

## Project structure

```
hypertension-predictor/
├── index.html              Vite entry
├── package.json
├── vite.config.js
├── public/
│   └── model.json          the trained model the app loads at runtime
├── src/
│   ├── main.jsx
│   ├── App.jsx             state, model loading, routing, layout
│   ├── index.css           styles (clinical theme, gauge, etc.)
│   ├── model.js            inference math + form constants + embedded fallback model
│   └── components/
│       ├── CheckView.jsx   the dynamic question form
│       ├── Gauge.jsx       the blood-pressure-style risk dial
│       ├── ResultPanel.jsx gauge + verdict + "what moved your estimate"
│       ├── HistoryView.jsx saved estimates
│       └── AboutView.jsx   model explanation + metrics
└── ml/
    ├── train.py            the pipeline that produced model.json
    └── data/
        └── diabetes_data.csv   the dataset (CDC BRFSS health survey)
```

## How the model works

`public/model.json` is a **logistic-regression classifier**. The label is `HighBP` (does the person have high blood pressure: yes/no). The inputs are 14 self-reportable factors. Blood-pressure readings are deliberately **not** used as inputs — including them would just re-state the definition of hypertension rather than learn a real pattern from risk factors.

Held-out performance: **ROC-AUC 0.775**, accuracy ~72% — a useful screening signal, clearly better than chance, but *not* a diagnosis.

The app runs the prediction in plain JavaScript (`src/model.js`): it standardizes each input with the saved scaler, applies the model's weights, and passes the result through the logistic function. This is mathematically identical to the Python model (verified to match to the decimal). `App.jsx` fetches `public/model.json` at startup, falling back to an embedded copy in `model.js` if the fetch fails.

## Retrain / modify

```bash
cd ml
pip install pandas scikit-learn numpy matplotlib joblib
python train.py
```
This regenerates `model.json` (plus `roc_curve.png` and `feature_importance.png`). Copy the new file to `public/model.json` — the app picks it up automatically on reload, no code change. (For the offline fallback to match, also paste the new contents into `EMBEDDED_MODEL` in `src/model.js`.)

To change which factors the model uses, edit `FEATURE_META`, `TARGET_COL`, and `DROP_COLS` at the top of `train.py`.

---

## ⚠️ Important

This tool **cannot diagnose anything**. High blood pressure usually has no symptoms, and the only way to know yours is an actual measurement taken by a healthcare professional. Treat the estimate as a prompt to get checked, nothing more.
