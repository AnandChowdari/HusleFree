"""Starter synthetic dataset generator for branch queue and load forecasting.

Generates `data/branch_queue_data.csv` modeling the 5 monthly timeline phases,
hourly patterns, lunch-hour capacity stagger, and post-holiday spikes.
"""

from pathlib import Path
import numpy as np
import pandas as pd


TIMELINE_PHASES = [
    (1, 5, "Days 1-5: Salary & Pension Surge"),
    (6, 10, "Days 6-10: EMI, Rent & Bill Cycle"),
    (11, 20, "Days 11-20: Mid-Month Advisory Wave"),
    (21, 25, "Days 21-25: SME & Commercial Pre-Closing"),
    (26, 31, "Days 26-31: Month-End Closing & Target Rush"),
]


def get_phase(day_of_month: int) -> str:
    for start, end, label in TIMELINE_PHASES:
        if start <= day_of_month <= end:
            return label
    return TIMELINE_PHASES[0][2]


def generate_dataset(num_rows: int = 5000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    days = rng.integers(1, 32, size=num_rows)
    hours = rng.integers(9, 17, size=num_rows)
    is_lunch = ((hours >= 13) & (hours <= 14)).astype(int)
    is_post_holiday = (rng.random(num_rows) < 0.18).astype(int)
    digital_deflection_rate = np.round(rng.uniform(0.15, 0.45, size=num_rows), 2)
    active_staff = rng.integers(3, 7, size=num_rows)

    footfall = []
    avg_wait = []
    for i in range(num_rows):
        day = int(days[i])
        hr = int(hours[i])
        base = 18
        if day <= 5:
            base += 12
        elif day <= 10:
            base += 8
        elif day <= 20:
            base += 4
        elif day <= 25:
            base += 9
        else:
            base += 15

        if 10 <= hr <= 12:
            base += 6
        if is_post_holiday[i]:
            base = int(base * 1.45)

        effective_footfall = max(5, int(base * (1.0 - digital_deflection_rate[i] * 0.5) + rng.normal(0, 3)))
        capacity = max(1, active_staff[i] * (0.6 if is_lunch[i] else 1.0))
        wait = max(2.0, round((effective_footfall / capacity) * 2.4 + rng.normal(0, 1.5), 1))

        footfall.append(effective_footfall)
        avg_wait.append(wait)

    return pd.DataFrame(
        {
            "day_of_month": days,
            "timeline_phase": [get_phase(int(d)) for d in days],
            "hour": hours,
            "is_lunch_window": is_lunch,
            "is_post_holiday": is_post_holiday,
            "active_staff_count": active_staff,
            "digital_deflection_rate": digital_deflection_rate,
            "hourly_footfall": footfall,
            "avg_wait_mins": avg_wait,
        }
    )


if __name__ == "__main__":
    output_path = Path(__file__).resolve().parent / "branch_queue_data.csv"
    df = generate_dataset()
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} rows at {output_path}")
