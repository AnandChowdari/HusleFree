"""Starter ML training script for branch footfall and wait-time forecasting."""

from pathlib import Path
import pickle
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor


ROOT_DIR = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT_DIR / "data" / "branch_queue_data.csv"
MODEL_PATH = Path(__file__).resolve().parent / "branch_load_model.pkl"

PHASE_MAP = {
    "Days 1-5: Salary & Pension Surge": 1,
    "Days 6-10: EMI, Rent & Bill Cycle": 2,
    "Days 11-20: Mid-Month Advisory Wave": 3,
    "Days 21-25: SME & Commercial Pre-Closing": 4,
    "Days 26-31: Month-End Closing & Target Rush": 5,
}


def train_and_save() -> Path:
    if DATA_PATH.exists():
        df = pd.read_csv(DATA_PATH)
    else:
        rng = np.random.default_rng(42)
        n = 500
        phases = rng.choice(list(PHASE_MAP.keys()), size=n)
        df = pd.DataFrame(
            {
                "timeline_phase": phases,
                "hour": rng.integers(9, 17, size=n),
                "is_lunch_window": rng.integers(0, 2, size=n),
                "is_post_holiday": rng.integers(0, 2, size=n),
                "active_staff_count": rng.integers(3, 7, size=n),
                "hourly_footfall": rng.integers(15, 45, size=n),
            }
        )

    df["phase_code"] = df["timeline_phase"].map(PHASE_MAP).fillna(1)
    features = df[["phase_code", "hour", "is_lunch_window", "is_post_holiday", "active_staff_count"]]
    target = df["hourly_footfall"]

    model = RandomForestRegressor(n_estimators=60, random_state=42)
    model.fit(features, target)

    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)
    return MODEL_PATH


if __name__ == "__main__":
    saved = train_and_save()
    print(f"Trained RandomForest model saved to {saved}")
