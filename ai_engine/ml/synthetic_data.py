"""Synthetic branch-load data, used until the team's real CSV is available.

SWAP POINT: once `data/branch_queue_data.csv` (owned by data/backend) exists,
`train_model.py` uses it automatically. This file then only backfills the
optional columns that the real CSV doesn't have.

Columns produced (superset of data/generate_dataset.py):
    day_of_month, timeline_phase, phase_code, hour, is_lunch_window (0 / 0.5 / 1),
    is_post_holiday, is_upi_outage, staff_on_leave, active_staff_count,
    digital_deflection_rate, teller_queue, cso_queue, loan_queue, rm_queue,
    hourly_footfall, avg_wait_mins
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from .features import (
    DEFAULT_ROLE_MIX,
    DESK_THROUGHPUT_PER_HOUR,
    LUNCH_CAPACITY_DROP,
    PHASES,
    lunch_overlap,
    phase_code_from_day,
)

PHASE_BASE_FOOTFALL = {1: 31.0, 2: 26.0, 3: 21.0, 4: 27.0, 5: 34.0}
# 9 AM .. 4 PM demand profile (lunch-hour walk-ins by working professionals peak at 1 PM).
HOUR_PROFILE = {9: 0.70, 10: 1.00, 11: 1.15, 12: 1.20, 13: 1.12, 14: 0.95, 15: 0.88, 16: 0.72}
POST_HOLIDAY_MULT = 1.50   # brief says +40-60%
UPI_OUTAGE_MULT = 1.35     # digital users converted into walk-ins


def expected_footfall(
    phase_code: int,
    hour: int,
    post_holiday: bool,
    upi_outage: bool,
    deflection_rate: float,
) -> float:
    """Noise-free demand curve. Also the predictor's heuristic fallback."""
    base = PHASE_BASE_FOOTFALL.get(int(phase_code), 24.0) * HOUR_PROFILE.get(int(hour), 0.8)
    if post_holiday:
        base *= POST_HOLIDAY_MULT
    if upi_outage:
        base *= UPI_OUTAGE_MULT
    return max(4.0, base * (1.0 - float(deflection_rate) * 0.6))


def expected_wait(footfall: float, desk_staff: float, lunch: float, lunch_drop: float = LUNCH_CAPACITY_DROP) -> float:
    capacity = max(0.5, desk_staff * (1.0 - lunch_drop * lunch))
    utilisation = footfall / (capacity * DESK_THROUGHPUT_PER_HOUR)
    # Queueing-style curve: waits grow sharply once utilisation passes ~0.85.
    return max(2.0, 4.0 + 9.0 * utilisation ** 2)


def generate_synthetic_dataset(num_rows: int = 6000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    days = rng.integers(1, 32, size=num_rows)
    hours = rng.integers(9, 17, size=num_rows)
    post_holiday = rng.random(num_rows) < 0.18
    upi_outage = rng.random(num_rows) < 0.06
    staff_leave = rng.random(num_rows) < 0.10
    total_staff = rng.choice([4, 5, 5, 5, 6], size=num_rows) - staff_leave.astype(int)

    rows = []
    for i in range(num_rows):
        phase = phase_code_from_day(int(days[i]))
        hour = int(hours[i])
        lunch = lunch_overlap(hour)
        deflection = float(rng.uniform(0.15, 0.45))
        if upi_outage[i]:
            deflection *= 0.35
        desk_staff = max(1, int(total_staff[i]) - 1)  # one Floor Greeter

        mean_ff = expected_footfall(phase, hour, bool(post_holiday[i]), bool(upi_outage[i]), deflection)
        footfall = max(3, int(round(mean_ff * rng.normal(1.0, 0.10))))
        wait = expected_wait(footfall, desk_staff, lunch) * rng.normal(1.0, 0.08)

        mix = DEFAULT_ROLE_MIX[phase]
        desk_queue = max(0, int(round(footfall * 0.35)))
        shares = rng.dirichlet([mix[r] * 40 for r in ("Teller", "CSO", "Loan Officer", "RM")])
        role_q = np.round(shares * desk_queue).astype(int)

        rows.append(
            {
                "day_of_month": int(days[i]),
                "timeline_phase": PHASES[phase],
                "phase_code": phase,
                "hour": hour,
                "is_lunch_window": lunch,
                "is_post_holiday": int(post_holiday[i]),
                "is_upi_outage": int(upi_outage[i]),
                "staff_on_leave": int(staff_leave[i]),
                "active_staff_count": desk_staff,
                "branch_type_code": 2,
                "digital_deflection_rate": round(deflection, 2),
                "teller_queue": int(role_q[0]),
                "cso_queue": int(role_q[1]),
                "loan_queue": int(role_q[2]),
                "rm_queue": int(role_q[3]),
                "hourly_footfall": footfall,
                "avg_wait_mins": round(max(2.0, wait), 1),
            }
        )
    return pd.DataFrame(rows)


if __name__ == "__main__":
    df = generate_synthetic_dataset()
    print(df.describe().T[["mean", "min", "max"]])
