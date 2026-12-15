"""Synthetic dataset generator for branch queue and load forecasting.

Run:  python data/generate_dataset.py   ->   data/branch_queue_data.csv (5,000 rows)

Models all 5 monthly phases, 9 AM–5 PM hourly windows, the 1:00–2:30 PM lunch
capacity drop (is_lunch_window = 1.0 at 1 PM, 0.5 at 2 PM), post-holiday spikes
(+40–60%), Digital/UPI outages, unplanned staff leave, digital deflection, per-role
counter queues and average wait. The generator logic lives in
ai_engine/ml/synthetic_data.py, so the training data and the live predictor share one
demand model.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from ai_engine.ml.synthetic_data import generate_synthetic_dataset  # noqa: E402


def generate_dataset(num_rows: int = 5000, seed: int = 7):
    return generate_synthetic_dataset(num_rows=num_rows, seed=seed)


if __name__ == "__main__":
    output_path = Path(__file__).resolve().parent / "branch_queue_data.csv"
    df = generate_dataset()
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} rows, {len(df.columns)} columns at {output_path}")
    print(df.groupby("timeline_phase")[["hourly_footfall", "avg_wait_mins"]].mean().round(1))
