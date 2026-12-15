"""Feature definitions shared by training and live prediction.

Keep this file the single place that knows how a live `/state` payload maps to
model features, so training and serving can never drift apart.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any, Dict, List

PHASES = {
    1: "Days 1-5: Salary & Pension Surge",
    2: "Days 6-10: EMI, Rent & Bill Cycle",
    3: "Days 11-20: Mid-Month Advisory Wave",
    4: "Days 21-25: SME & Commercial Pre-Closing",
    5: "Days 26-31: Month-End Closing & Target Rush",
}
PHASE_SHORT = {
    1: "Days 1-5 Salary & Pension Surge",
    2: "Days 6-10 EMI & Bill Cycle",
    3: "Days 11-20 Mid-Month Advisory Wave",
    4: "Days 21-25 SME Pre-Closing",
    5: "Days 26-31 Month-End Rush",
}

# Core features named in the brief, plus two optional shock features.
CORE_FEATURES = [
    "phase_code",
    "hour",
    "is_lunch_window",
    "is_post_holiday",
    "active_staff_count",
    "digital_deflection_rate",
]
OPTIONAL_FEATURES = ["is_upi_outage", "staff_on_leave", "branch_type_code"]
BRANCH_TYPE_CODE = {"rural": 0, "semi_urban": 1, "urban": 2}
# Live role name -> dataset column suffix (queue_<x>, staff_<x>, avg_wait_<x>).
ROLE_DATA_KEY = {"Teller": "teller", "CSO": "cso", "Loan Officer": "loan_officer", "RM": "rm"}
ROLE_CODE = {"Teller": 0, "CSO": 1, "Loan Officer": 2, "RM": 3}
ROLE_WAIT_FEATURES = ["role_code", "queue", "staff", "phase_code", "hour", "is_lunch_window", "is_post_holiday", "is_upi_outage", "branch_type_code"]
FEATURES = CORE_FEATURES + OPTIONAL_FEATURES
TARGETS = ["hourly_footfall", "avg_wait_mins"]

ROLES = ["Teller", "CSO", "Loan Officer", "RM", "Floor Greeter"]
DESK_ROLES = ["Teller", "CSO", "Loan Officer", "RM"]

# Share of desk demand per role in each phase (used when real data has no per-role columns).
DEFAULT_ROLE_MIX = {
    1: {"Teller": 0.55, "CSO": 0.20, "Loan Officer": 0.10, "RM": 0.15},
    2: {"Teller": 0.25, "CSO": 0.50, "Loan Officer": 0.10, "RM": 0.15},
    3: {"Teller": 0.25, "CSO": 0.20, "Loan Officer": 0.30, "RM": 0.25},
    4: {"Teller": 0.25, "CSO": 0.20, "Loan Officer": 0.10, "RM": 0.45},
    5: {"Teller": 0.35, "CSO": 0.25, "Loan Officer": 0.20, "RM": 0.20},
}

# Operating assumptions (one desk serves ~6 guests/hour, ~10 min each).
DESK_THROUGHPUT_PER_HOUR = 6.0
LUNCH_CAPACITY_DROP = 0.40          # default staggered-break drop
LUNCH_STAGGER_CAPACITY_DROP = 0.50  # when "Lunch-Hour Stagger" modifier is active


def phase_code_from_label(label: Any, day_of_month: Any = None) -> int:
    """Map 'Days 6-10: ...' (or a day of month) to phase 1-5."""
    if day_of_month is not None:
        try:
            day = int(day_of_month)
            return phase_code_from_day(day)
        except (TypeError, ValueError):
            pass
    match = re.search(r"Days\s*(\d+)\s*[-–]\s*(\d+)", str(label or ""), re.IGNORECASE)
    if match:
        return phase_code_from_day(int(match.group(1)))
    return 3


def phase_code_from_day(day: int) -> int:
    if day <= 5:
        return 1
    if day <= 10:
        return 2
    if day <= 20:
        return 3
    if day <= 25:
        return 4
    return 5


def lunch_overlap(hour: int) -> float:
    """Fraction of the hour inside the 1:00-2:30 PM lunch window."""
    if hour == 13:
        return 1.0
    if hour == 14:
        return 0.5
    return 0.0


def format_slot(hour: int) -> str:
    suffix = "AM" if hour % 24 < 12 else "PM"
    h12 = hour % 12 or 12
    return f"{h12:02d}:00 {suffix}"


def parse_clock_hour(text: Any, default: float = 11.5) -> float:
    """'11:30 AM' -> 11.5. Returns default on anything unparseable."""
    match = re.match(r"\s*(\d{1,2})(?::(\d{2}))?\s*([AaPp][Mm])?", str(text or ""))
    if not match:
        return default
    hour = int(match.group(1)) % 12 if match.group(3) else int(match.group(1))
    if match.group(3) and match.group(3).lower() == "pm":
        hour += 12
    minutes = int(match.group(2) or 0)
    return hour + minutes / 60.0


@dataclass
class BranchContext:
    """Everything the predictor needs, parsed once from the live state."""

    phase_code: int
    phase_label: str
    modifiers: List[str]
    post_holiday: bool
    lunch_stagger: bool
    upi_outage: bool
    staff_leave: bool
    nach_surge: bool
    now_hour: float
    desk_staff: int
    total_queue: int
    deflection_rate: float
    branch_type_code: int = 2
    counters: List[Dict[str, Any]] = field(default_factory=list)
    roster: List[Dict[str, Any]] = field(default_factory=list)
    tokens: List[Dict[str, Any]] = field(default_factory=list)

    @property
    def phase_short(self) -> str:
        return PHASE_SHORT.get(self.phase_code, self.phase_label)

    def modifier_phrase(self) -> str:
        parts = []
        if self.post_holiday:
            parts.append("Post-Holiday Spike")
        if self.lunch_stagger:
            parts.append("Lunch-Hour Stagger")
        if self.upi_outage:
            parts.append("Digital/UPI Outage")
        if self.staff_leave:
            parts.append("Staff Leave")
        if self.nach_surge:
            parts.append("NACH Clearing Surge")
        return " + ".join(parts)


def parse_modifiers(modifiers: List[str]) -> Dict[str, bool]:
    text = " | ".join(str(m).lower() for m in modifiers or [])
    return {
        "post_holiday": "holiday" in text or "monday" in text,
        "lunch_stagger": "lunch" in text,
        "upi_outage": "outage" in text or "upi" in text or "downtime" in text,
        "staff_leave": "leave" in text or "absent" in text,
        "nach_surge": "nach" in text,
    }


def build_context(state: Dict[str, Any]) -> BranchContext:
    state = state or {}
    counters = list(state.get("counters") or [])
    roster = list(state.get("staff_roster") or [])
    tokens = list(state.get("tokens") or [])
    modifiers = list(state.get("active_modifiers") or [])
    flags = parse_modifiers(modifiers)
    kpis = state.get("kpis") or {}

    label = str(state.get("timeline_phase") or PHASES[3])
    phase = phase_code_from_label(label)

    if roster:
        desk_staff = sum(1 for s in roster if s.get("current_role") != "Floor Greeter")
    else:
        desk_staff = sum(1 for c in counters if c.get("role") != "Floor Greeter") or 4
    if flags["staff_leave"]:
        desk_staff -= 1
    desk_staff = max(1, desk_staff)

    total_queue = int(sum(int(c.get("queue_count", 0) or 0) for c in counters))
    deflected = int(kpis.get("digital_deflected_count", 0) or 0)
    walk_ins = total_queue + sum(1 for t in tokens if t.get("status") != "Completed")
    rate = deflected / max(1, deflected + walk_ins) if (deflected or walk_ins) else 0.3
    rate = min(0.55, max(0.10, rate))
    if flags["upi_outage"]:
        rate = min(rate, 0.12)

    branch = state.get("branch_info") or {}
    btype = str(branch.get("branch_type") or "").lower()
    if btype:
        btype_code = 0 if "rural" in btype else 1 if "semi" in btype else 2
    else:
        # No explicit type: infer from size. Team dataset averages: rural 4.1, semi-urban 7.4,
        # urban 10.7 desk staff. The 4-desk demo branch is modelled with semi-urban demand
        # (rural demand would never show a surge; urban demand would swamp 4 desks all day).
        btype_code = 0 if desk_staff <= 3 else 1 if desk_staff <= 6 else 2
    return BranchContext(
        branch_type_code=btype_code,
        phase_code=phase,
        phase_label=label,
        modifiers=modifiers,
        now_hour=parse_clock_hour(branch.get("current_time")),
        desk_staff=desk_staff,
        total_queue=total_queue,
        deflection_rate=round(rate, 2),
        counters=counters,
        roster=roster,
        tokens=tokens,
        **flags,
    )


def feature_row(ctx: BranchContext, hour: int) -> Dict[str, float]:
    lunch = lunch_overlap(hour)
    if ctx.lunch_stagger and hour in (13, 14):
        lunch = 1.0
    return {
        "phase_code": float(ctx.phase_code),
        "hour": float(hour),
        "is_lunch_window": float(lunch),
        "is_post_holiday": float(ctx.post_holiday),
        "active_staff_count": float(ctx.desk_staff),  # effective desk staff (excl. Floor Greeter)
        "digital_deflection_rate": float(ctx.deflection_rate),
        "is_upi_outage": float(ctx.upi_outage),
        "staff_on_leave": float(ctx.staff_leave),
        "branch_type_code": float(ctx.branch_type_code),
    }


def role_wait_row(ctx: BranchContext, role: str, queue: int, staff: int, hour: int) -> List[float]:
    lunch = 1.0 if (ctx.lunch_stagger or hour in (13, 14)) and hour in (13, 14) else 0.0
    values = {
        "role_code": ROLE_CODE.get(role, 1), "queue": queue, "staff": staff, "phase_code": ctx.phase_code,
        "hour": hour, "is_lunch_window": lunch, "is_post_holiday": float(ctx.post_holiday),
        "is_upi_outage": float(ctx.upi_outage), "branch_type_code": ctx.branch_type_code,
    }
    return [float(values[f]) for f in ROLE_WAIT_FEATURES]
