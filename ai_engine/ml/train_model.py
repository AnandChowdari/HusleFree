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
    from ai_engine.config import FEEDBACK_PATH, METRICS_PATH, MODEL_PATH, PROFILE_PATH, REAL_DATASET_PATH, STAFF_ROSTER_PATH, VISIT_LOG_PATH  # type: ignore
    from ai_engine.ml.features import (  # type: ignore
        BRANCH_TYPE_CODE, DEFAULT_ROLE_MIX, FEATURES, OPTIONAL_FEATURES, ROLE_CODE, ROLE_DATA_KEY, ROLE_WAIT_FEATURES, TARGETS,
        lunch_overlap, phase_code_from_label,
    )
    from ai_engine.ml.synthetic_data import generate_synthetic_dataset  # type: ignore
else:
    from ..config import FEEDBACK_PATH, METRICS_PATH, MODEL_PATH, PROFILE_PATH, REAL_DATASET_PATH, STAFF_ROSTER_PATH, VISIT_LOG_PATH
    from .features import (
        BRANCH_TYPE_CODE, DEFAULT_ROLE_MIX, FEATURES, OPTIONAL_FEATURES, ROLE_CODE, ROLE_DATA_KEY, ROLE_WAIT_FEATURES, TARGETS,
        lunch_overlap, phase_code_from_label,
    )
    from .synthetic_data import generate_synthetic_dataset

ROLE_QUEUE_COLUMNS = {"Teller": "teller_queue", "CSO": "cso_queue", "Loan Officer": "loan_queue", "RM": "rm_queue"}


def load_training_data() -> Tuple[pd.DataFrame, str]:
    """Return (dataframe with all FEATURES + TARGETS, source label)."""
    source = "synthetic (ai_engine generator)"
    df = None
    if REAL_DATASET_PATH.exists():
        try:
            df = pd.read_csv(REAL_DATASET_PATH)
            if "hourly_footfall" not in df.columns and "footfall" in df.columns:
                df = df.rename(columns={"footfall": "hourly_footfall"})
            if not set(TARGETS).issubset(df.columns):
                print(f"[train] {REAL_DATASET_PATH.name} lacks {TARGETS}; using synthetic data.")
                df = None
            else:
                source = f"data/{REAL_DATASET_PATH.name}"
        except Exception as exc:  # corrupt / locked file
            print(f"[train] Could not read {REAL_DATASET_PATH}: {exc}; using synthetic data.")
            df = None
    if df is None:
        df = generate_synthetic_dataset()
    return normalise_columns(df), source


def normalise_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Derive/backfill feature columns so any reasonable CSV schema trains."""
    df = df.copy()
    if "timeline_phase" not in df.columns and "cycle_phase" in df.columns:
        df["timeline_phase"] = df["cycle_phase"]
    if "is_upi_outage" not in df.columns and "upi_outage" in df.columns:
        df["is_upi_outage"] = df["upi_outage"]
    if "unplanned_leave" in df.columns:  # live "Staff Leave" modifier == unplanned absence
        df["staff_on_leave"] = (df["unplanned_leave"] > 0).astype(int)
    staff_cols = [f"staff_{k}" for k in ROLE_DATA_KEY.values()]
    if all(c in df.columns for c in staff_cols):  # effective desk FTE
        df["active_staff_count"] = df[staff_cols].sum(axis=1)
    if "branch_type" in df.columns and "branch_type_code" not in df.columns:
        df["branch_type_code"] = df["branch_type"].map(BRANCH_TYPE_CODE).fillna(2)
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
        "branch_type_code": 2,
    }
    for col, value in defaults.items():
        if col not in df.columns:
            df[col] = value
    df = df.dropna(subset=FEATURES + TARGETS)
    return df


FOOTFALL_TYPE_ROLE = {"footfall_cash": "Teller", "footfall_pension": "Teller", "footfall_account_kyc": "CSO",
                      "footfall_loan": "Loan Officer", "footfall_advisory_sme": "RM"}


def learned_role_mix(df: pd.DataFrame) -> Dict[int, Dict[str, float]]:
    """Per-phase share of desk demand by role, learned from data when columns exist."""
    if all(c in df.columns for c in FOOTFALL_TYPE_ROLE):
        mix = {}
        for phase, g in df.groupby("phase_code"):
            totals: Dict[str, float] = {}
            for col, role in FOOTFALL_TYPE_ROLE.items():
                totals[role] = totals.get(role, 0.0) + float(g[col].sum())
            grand = sum(totals.values()) or 1.0
            mix[int(phase)] = {r: round(v / grand, 3) for r, v in totals.items()}
        return {p: mix.get(p, DEFAULT_ROLE_MIX[p]) for p in DEFAULT_ROLE_MIX}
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


def train_role_wait_model(df: pd.DataFrame, verbose: bool = True):
    """Per-role wait model: (role, queue, staff, context) -> avg wait. Powers staff-move what-ifs."""
    from sklearn.ensemble import GradientBoostingRegressor
    from sklearn.metrics import mean_absolute_error, r2_score
    from sklearn.model_selection import train_test_split

    parts = []
    for role, key in ROLE_DATA_KEY.items():
        cols = {f"queue_{key}": "queue", f"staff_{key}": "staff", f"avg_wait_{key}": "wait"}
        if not all(c in df.columns for c in cols):
            return None, None
        part = df[list(cols) + ["phase_code", "hour", "is_lunch_window", "is_post_holiday", "is_upi_outage", "branch_type_code"]]
        part = part.rename(columns=cols).assign(role_code=ROLE_CODE[role])
        parts.append(part[part["staff"] > 0])
    data = pd.concat(parts).dropna()
    X, y = data[ROLE_WAIT_FEATURES].astype(float).to_numpy(), data["wait"].astype(float).to_numpy()
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
    model = GradientBoostingRegressor(n_estimators=250, max_depth=4, learning_rate=0.05, random_state=42)
    model.fit(X_tr, y_tr)
    pred = model.predict(X_te)
    metrics = {"r2": round(float(r2_score(y_te, pred)), 4), "mae": round(float(mean_absolute_error(y_te, pred)), 3), "rows": int(len(data))}
    model.fit(X, y)
    if verbose:
        print(f"[train] role-wait model            R2={metrics['r2']:.3f} MAE={metrics['mae']:.2f}m on {metrics['rows']} role-hours")
    return model, metrics


ROLE_FROM_DATA = {"teller": "Teller", "cso": "CSO", "loan_officer": "Loan Officer", "rm": "RM"}


def build_data_profile(verbose: bool = True) -> Dict[str, Any]:
    """Operational stats from visit_log / feedback / staff_roster (each optional)."""
    profile: Dict[str, Any] = {"sources": []}
    if VISIT_LOG_PATH.exists():
        v = pd.read_csv(VISIT_LOG_PATH, usecols=["counter_role", "service_type", "wait_min", "service_min", "status", "digital_eligible"])
        profile["sources"].append(VISIT_LOG_PATH.name)
        served = v[v["status"] == "served"]
        svc = served.groupby("counter_role")["service_min"].mean()
        profile["service_min_by_role"] = {ROLE_FROM_DATA.get(k, k): round(float(x), 1) for k, x in svc.items()}
        profile["throughput_per_desk_hour"] = round(60.0 / float(served["service_min"].mean()), 2)
        v["wait_bucket"] = pd.cut(v["wait_min"], [-1, 10, 20, 30, 1e9], labels=["0-10", "10-20", "20-30", "30+"])
        ab = v.assign(abandoned=(v["status"] == "abandoned").astype(float)).groupby(["counter_role", "wait_bucket"], observed=True)["abandoned"].mean()
        profile["walkaway_rate"] = {}
        for (role, bucket), rate in ab.items():
            profile["walkaway_rate"].setdefault(ROLE_FROM_DATA.get(role, role), {})[str(bucket)] = round(float(rate), 3)
        profile["digital_eligible_share"] = {k: round(float(x), 3) for k, x in v.groupby("service_type")["digital_eligible"].mean().items()}
    if FEEDBACK_PATH.exists():
        f = pd.read_csv(FEEDBACK_PATH, usecols=["rating", "topic"])
        profile["sources"].append(FEEDBACK_PATH.name)
        complaints = f[f["rating"] <= 2]
        top = complaints["topic"].value_counts(normalize=True).head(3)
        profile["complaint_topics"] = {k: round(float(x), 3) for k, x in top.items()}
        profile["avg_rating"] = round(float(f["rating"].mean()), 2)
    if STAFF_ROSTER_PATH.exists():
        r = pd.read_csv(STAFF_ROSTER_PATH, usecols=["status", "is_peak_day"])
        profile["sources"].append(STAFF_ROSTER_PATH.name)
        rate = r.assign(u=(r["status"] == "unplanned_leave").astype(float)).groupby("is_peak_day")["u"].mean()
        profile["unplanned_leave_rate"] = {("peak" if k else "normal"): round(float(x), 3) for k, x in rate.items()}
    if not profile["sources"] and PROFILE_PATH.exists():
        # Raw logs not on this machine: keep the committed profile instead of overwriting it.
        return json.loads(PROFILE_PATH.read_text(encoding="utf-8"))
    PROFILE_PATH.write_text(json.dumps(profile, indent=2), encoding="utf-8")
    if verbose and profile["sources"]:
        print(f"[train] data profile from {profile['sources']} -> {PROFILE_PATH.name}: "
              f"throughput={profile.get('throughput_per_desk_hour')}/desk-hr, complaints={profile.get('complaint_topics')}")
    return profile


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

    role_model, role_metrics = train_role_wait_model(df, verbose) if not fast or len(df) <= 6000 else (None, None)
    try:
        profile = build_data_profile(verbose)
    except Exception as exc:  # profile is optional garnish
        profile = {"error": str(exc)}

    artifact = {
        "model": best_model,
        "role_wait_model": role_model,
        "role_wait_metrics": role_metrics,
        "profile": profile,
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

    summary = {k: v for k, v in artifact.items() if k not in ("model", "role_wait_model")}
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
