"""
Hypertension (HighBP) predictor — training pipeline.
Trains on CDC BRFSS survey data and exports a model.json the web app runs in-browser.

Run:  python train.py
Needs the CSV at ./data/diabetes_data.csv  (the file is health-survey data; we use HighBP as the label)
Outputs: ./model.json  (+ roc_curve.png, feature_importance.png)
"""
import json
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import (accuracy_score, roc_auc_score, precision_score,
                             recall_score, f1_score, confusion_matrix, roc_curve)

# ---- config (the four decisions we locked in) ----
CSV_PATH   = "data/diabetes_data.csv"
TARGET_COL = "HighBP"                                   # <-- the hypertension label
DROP_COLS  = ["Diabetes", "Stroke", "HeartDiseaseorAttack"]  # don't predict disease-from-disease

# Human labels + input hints so the web form can build itself from model.json
FEATURE_META = {
    "Age":        {"type": "ordinal", "label": "Age group", "min": 1, "max": 13,
                   "help": "1=18-24, 2=25-29 … 13=80+ (5-year brackets)"},
    "Sex":        {"type": "binary",  "label": "Sex", "options": {"0": "Female", "1": "Male"}},
    "HighChol":   {"type": "binary",  "label": "High cholesterol?", "options": {"0": "No", "1": "Yes"}},
    "CholCheck":  {"type": "binary",  "label": "Cholesterol check in last 5 yrs?", "options": {"0": "No", "1": "Yes"}},
    "BMI":        {"type": "numeric", "label": "BMI", "min": 12, "max": 60},
    "Smoker":     {"type": "binary",  "label": "Smoked 100+ cigarettes in life?", "options": {"0": "No", "1": "Yes"}},
    "PhysActivity":{"type": "binary", "label": "Physical activity in last 30 days?", "options": {"0": "No", "1": "Yes"}},
    "Fruits":     {"type": "binary",  "label": "Eat fruit daily?", "options": {"0": "No", "1": "Yes"}},
    "Veggies":    {"type": "binary",  "label": "Eat vegetables daily?", "options": {"0": "No", "1": "Yes"}},
    "HvyAlcoholConsump":{"type":"binary","label":"Heavy alcohol use?","options":{"0":"No","1":"Yes"}},
    "GenHlth":    {"type": "ordinal", "label": "General health", "min": 1, "max": 5,
                   "help": "1=Excellent, 2=Very good, 3=Good, 4=Fair, 5=Poor"},
    "MentHlth":   {"type": "numeric", "label": "Days of poor mental health in the last 30 days (stress, depression, emotional problems)", "min": 0, "max": 30},
    "PhysHlth":   {"type": "numeric", "label": "Days of poor physical health in the last 30 days (physical illness or injury)", "min": 0, "max": 30},
    "DiffWalk":   {"type": "binary",  "label": "Difficulty walking/climbing stairs?", "options": {"0": "No", "1": "Yes"}},
}

# ---- load & inspect ----
df = pd.read_csv(CSV_PATH)
print(f"Loaded {df.shape[0]:,} rows x {df.shape[1]} cols")

# ---- LEAKAGE GUARD: a blood-pressure column must never be a FEATURE (it defines the label) ----
bp_like = [c for c in df.columns
           if any(k in c.lower() for k in ["systolic", "diastolic", "ap_hi", "ap_lo", "sbp", "dbp"])]
print("Raw BP feature columns found:", bp_like if bp_like else "none — clean")
# (HighBP here is the label itself, not a raw reading, so there is no leakage.)

# ---- build X / y, drop disease outcomes + dedupe (BRFSS has ~9% identical rows) ----
y_full = df[TARGET_COL].astype(int)
X_full = df.drop(columns=[TARGET_COL] + [c for c in DROP_COLS if c in df.columns] + bp_like)
combined = pd.concat([X_full, y_full.rename("y")], axis=1).drop_duplicates().dropna()
X = combined[X_full.columns]
y = combined["y"].astype(int)
features = list(X.columns)
print(f"After dedupe: {len(X):,} rows | {len(features)} features | positive rate {y.mean():.3f}")
print("Features:", features)

# ---- split + scale (scaler fit on TRAIN only) ----
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
scaler = StandardScaler().fit(Xtr)
Xtr_s, Xte_s = scaler.transform(Xtr), scaler.transform(Xte)

# ---- train both, compare ----
lr = LogisticRegression(max_iter=2000).fit(Xtr_s, ytr)
rf = RandomForestClassifier(n_estimators=300, n_jobs=-1, random_state=42).fit(Xtr, ytr)

def report(name, model, Xeval, proba):
    pred = (proba >= 0.5).astype(int)
    print(f"\n{name}")
    print(f"  accuracy : {accuracy_score(yte, pred):.3f}")
    print(f"  roc_auc  : {roc_auc_score(yte, proba):.3f}")
    print(f"  precision: {precision_score(yte, pred):.3f}")
    print(f"  recall   : {recall_score(yte, pred):.3f}")
    print(f"  f1       : {f1_score(yte, pred):.3f}")
    print(f"  confusion: {confusion_matrix(yte, pred).tolist()}")
    return roc_auc_score(yte, proba)

lr_p = lr.predict_proba(Xte_s)[:, 1]
rf_p = rf.predict_proba(Xte)[:, 1]
lr_auc = report("LogisticRegression (shipping this one)", lr, Xte_s, lr_p)
rf_auc = report("RandomForest (comparison)", rf, Xte, rf_p)

# ---- plots ----
plt.figure(figsize=(6, 5))
for nm, p in [("LogReg", lr_p), ("RandForest", rf_p)]:
    fpr, tpr, _ = roc_curve(yte, p)
    plt.plot(fpr, tpr, label=f"{nm} (AUC={roc_auc_score(yte, p):.3f})")
plt.plot([0, 1], [0, 1], "--", color="grey")
plt.xlabel("False positive rate"); plt.ylabel("True positive rate")
plt.title("ROC — hypertension (HighBP)"); plt.legend(); plt.tight_layout()
plt.savefig("roc_curve.png", dpi=120); plt.close()

imp = pd.Series(rf.feature_importances_, index=features).sort_values()
plt.figure(figsize=(7, 5))
imp.plot(kind="barh"); plt.title("Feature importance (RandomForest)")
plt.tight_layout(); plt.savefig("feature_importance.png", dpi=120); plt.close()

# ---- export the logistic model for the browser ----
model_json = {
    "feature_order": features,
    "feature_meta": {f: FEATURE_META.get(f, {"type": "numeric", "label": f}) for f in features},
    "scaler_mean": scaler.mean_.tolist(),
    "scaler_scale": scaler.scale_.tolist(),
    "coef": lr.coef_[0].tolist(),
    "intercept": float(lr.intercept_[0]),
    "threshold": 0.5,
    "metrics": {"accuracy": round(accuracy_score(yte, (lr_p >= .5).astype(int)), 3),
                "roc_auc": round(lr_auc, 3)},
    "trained_on": "CDC BRFSS survey (HighBP label); blood-pressure readings excluded — risk from self-reported factors",
}
with open("model.json", "w") as f:
    json.dump(model_json, f, indent=2)

# ---- show the exact math the browser will run, on one example ----
def predict(raw: dict) -> float:
    x = np.array([raw[f] for f in features], float)
    z = np.dot((x - scaler.mean_) / scaler.scale_, lr.coef_[0]) + lr.intercept_[0]
    return 1 / (1 + np.exp(-z))

example = dict(Age=11, Sex=1, HighChol=1, CholCheck=1, BMI=34, Smoker=1, PhysActivity=0,
               Fruits=0, Veggies=0, HvyAlcoholConsump=0, GenHlth=4, MentHlth=5, PhysHlth=10, DiffWalk=1)
print(f"\nExample (older, high BMI, smoker, fair health) -> hypertension probability {predict(example):.1%}")
print(f"\nWrote model.json  (LR AUC {lr_auc:.3f}, RF AUC {rf_auc:.3f})")
