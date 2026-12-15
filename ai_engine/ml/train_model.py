"""Train the branch load model (hourly footfall + average wait).

Run:  python ai_engine/ml/train_model.py

Data source priority:
  1. data/branch_queue_data.csv   (real / team dataset; SWAP POINT)
  2. ai_engine synthetic generator (fallback until the CSV exists)

Two candidate models are compared on a held-out split (RandomForest vs
GradientBoosting); the better one by mean R^2 is saved with its metrics.
"""

from __future__ import annotations

import json
import pickle
import sys
import time
from pathlib import Path
from typing import Any, Dict, Tuple

import numpy as np
import pandas as pd

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
    from ai_engine.config import METRICS_PATH, MODEL_PATH, REAL_DATASET_PATH  # type: ignore
    from ai_engine.ml.features import (  # type: ignore
        DEFAULT_ROLE_MIX, FEATURES, OPTIONAL_FEATURES, TARGETS, lunch_overlap, phase_code_from_label,
    )
    from ai_engine.ml.synthetic_data import generate_synthetic_dataset  # type: ignore
else:
    from ..config import METRICS_PATH, MODEL_PATH, REAL_DATASET_PATH
    from .features import DEFAULT_ROLE_MIX, FEATURES, OPTIONAL_FEATURES, TARGETS, lunch_overlap, phase_code_from_label
    from .synthetic_data import generate_synthetic_dataset

ROLE_QUEUE_COLUMNS = {"Teller": "teller_queue", "CSO": "cso_queue", "Loan Officer": "loan_queue", "RM": "rm_queue"}


def load_training_data() -> Tuple[pd.DataFrame, str]:
    """Return (dataframe with all FEATURES + TARGETS, source label)."""
    source = "synthetic (ai_engine generator)"
    df = None
    if REAL_DATASET_PATH.exists():
        try:
            df = pd.read_csv(REAL_DATASET_PATH)
            if not set(TARGETS).issubset(df.columns):
                print(f"[train] {REAL_DATASET_PATH.name} lacks {TARGETS}; using synthetic data.")
                df = None
            else:
                source = "data/branch_queue_data.csv"
        except Exception as exc:  # corrupt / locked file
            print(f"[train] Could not read {REAL_DATASET_PATH}: {exc}; using synthetic data.")
            df = None
    if df is None:
        df = generate_synthetic_dataset()
    return normalise_columns(df), source


def normalise_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Derive/backfill feature columns so any reasonable CSV schema trains."""
    df = df.copy()
    if "phase_code" not in df.columns:
        day_col = df["day_of_month"] if "day_of_month" in df.columns else [None] * len(df)
        label_col = df["timeline_phase"] if "timeline_phase" in df.columns else [""] * len(df)
        df["phase_code"] = [phase_code_from_label(lbl, day) for lbl, day in zip(label_col, day_col)]
    if "is_lunch_window" not in df.columns and "hour" in df.columns:
        df["is_lunch_window"] = df["hour"].astype(int).map(lunch_overlap)
    defaults = {
        "is_post_holiday": 0,
        "active_staff_count": 5,
        "digital_deflection_rate": 0.3,
        "is_upi_outage": 0,
        "staff_on_leave": 0,
    }
    for col, value in defaults.items():
        if col not in df.columns:
            df[col] = value
    df = df.dropna(subset=FEATURES + TARGETS)
    return df


def learned_role_mix(df: pd.DataFrame) -> Dict[int, Dict[str, float]]:
    """Per-phase share of desk demand by role, learned from data when columns exist."""
    if not all(col in df.columns for col in ROLE_QUEUE_COLUMNS.values()):
        return DEFAULT_ROLE_MIX
    mix: Dict[int, Dict[str, float]] = {}
    for phase, group in df.groupby("phase_code"):
        totals = {role: float(group[col].sum()) for role, col in ROLE_QUEUE_COLUMNS.items()}
        grand = sum(totals.values()) or 1.0
        mix[int(phase)] = {role: round(v / grand, 3) for role, v in totals.items()}
    return {p: mix.get(p, DEFAULT_ROLE_MIX[p]) for p in DEFAULT_ROLE_MIX}


def _metrics(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, Dict[str, float]]:
    from sklearn.metrics import mean_absolute_error, r2_score

    out = {}
    for i, target in enumerate(TARGETS):
        out[target] = {
            "r2": round(float(r2_score(y_true[:, i], y_pred[:, i])), 4),
            "mae": round(float(mean_absolute_error(y_true[:, i], y_pred[:, i])), 3),
        }
    return out


def train_and_save(verbose: bool = True, fast: bool = False) -> Dict[str, Any]:
    from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
    from sklearn.model_selection import train_test_split
    from sklearn.multioutput import MultiOutputRegressor

    started = time.time()
    df, source = load_training_data()
    X = df[FEATURES].astype(float).to_numpy()
    y = df[TARGETS].astype(float).to_numpy()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    n_trees = 80 if fast else 250
    candidates = {
        "RandomForestRegressor": RandomForestRegressor(
            n_estimators=n_trees, max_depth=14, min_samples_leaf=3, random_state=42, n_jobs=-1
        ),
    }
    if not fast:
        candidates["GradientBoostingRegressor"] = MultiOutputRegressor(
            GradientBoostingRegressor(n_estimators=300, max_depth=3, learning_rate=0.05, random_state=42)
        )

    results = {}
    for name, model in candidates.items():
        model.fit(X_train, y_train)
        results[name] = (model, _metrics(y_test, model.predict(X_test)))
        if verbose:
            m = results[name][1]
            print(
                f"[train] {name:<26} footfall R2={m['hourly_footfall']['r2']:.3f} "
                f"MAE={m['hourly_footfall']['mae']:.2f} | wait R2={m['avg_wait_mins']['r2']:.3f} "
                f"MAE={m['avg_wait_mins']['mae']:.2f}m"
            )

    best_name = max(results, key=lambda n: np.mean([v["r2"] for v in results[n][1].values()]))
    best_model, best_metrics = results[best_name]
    best_model.fit(X, y)  # refit on all rows for serving

    # Optional shock features only count as "learned" if the data actually varies on them.
    learned_optional = [f for f in OPTIONAL_FEATURES if df[f].nunique() > 1]

    artifact = {
        "model": best_model,
        "model_name": best_name,
        "features": FEATURES,
        "targets": TARGETS,
        "learned_optional_features": learned_optional,
        "role_mix": learned_role_mix(df),
        "data_source": source,
        "rows": int(len(df)),
        "metrics": best_metrics,
        "trained_at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(MODEL_PATH, "wb") as fh:
        pickle.dump(artifact, fh)

    summary = {k: v for k, v in artifact.items() if k != "model"}
    summary["all_candidates"] = {n: r[1] for n, r in results.items()}
    summary["train_seconds"] = round(time.time() - started, 2)
    METRICS_PATH.write_text(json.dumps(summary, indent=2, default=str), encoding="utf-8")

    if verbose:
        print(f"[train] data: {source}, rows={len(df)}")
        print(f"[train] selected {best_name}; saved model -> {MODEL_PATH}")
        print(f"[train] metrics -> {METRICS_PATH} ({summary['train_seconds']}s)")
    return summary


if __name__ == "__main__":
    train_and_save(fast="--fast" in sys.argv)
