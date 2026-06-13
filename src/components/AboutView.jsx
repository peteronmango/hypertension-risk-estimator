export default function AboutView({ model }) {
  const m = model.metrics
  return (
    <section className="card">
      <div className="about">
        <p>
          Pressure Check estimates the <b>likelihood that someone has high blood pressure</b> based on
          everyday factors — age, weight, general health, and a few lifestyle habits.
        </p>
        <p>
          The model is a logistic-regression classifier trained on the CDC's Behavioral Risk Factor
          Surveillance System (BRFSS), a large national health survey. Crucially, actual blood-pressure
          readings were <b>excluded</b> from its inputs — otherwise it would simply be re-stating the
          definition of hypertension instead of learning a real pattern from risk factors.
        </p>
        <div className="metrics">
          <div className="metric"><div className="n">{m.roc_auc.toFixed(3)}</div><div className="l">ROC-AUC</div></div>
          <div className="metric"><div className="n">{Math.round(m.accuracy * 100)}%</div><div className="l">Accuracy</div></div>
          <div className="metric"><div className="n">{model.feature_order.length}</div><div className="l">Inputs</div></div>
        </div>
        <p className="muted">
          An AUC of {m.roc_auc.toFixed(2)} means the model is meaningfully better than chance at telling
          apart people who do and don't have high blood pressure — a useful screening signal, not a
          clinical verdict.
        </p>
        <div className="callout">
          <b>Important:</b> this tool can't diagnose anything. High blood pressure often has no symptoms,
          so the only way to know yours is an actual measurement. If you're concerned, see a healthcare professional.
        </div>
      </div>
    </section>
  )
}
