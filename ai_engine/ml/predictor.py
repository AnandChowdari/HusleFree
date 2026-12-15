"""Live branch load prediction + bottleneck recommendations.

Public API (called by backend/main.py):
    predict_branch_load(state_dict) -> {"forecast_4hr": [...], "recommendations": [...], "meta": {...}}

Guarantees:
  * Never raises: any internal error falls back to a minimal valid payload.
  * Works with no model file: trains once on first use (if scikit-learn is
    available), otherwise uses a heuristic curve calibrated to the same data.
  * Output keys match CONTEXT.md exactly (`meta` is extra and ignored by the backend).
"""

from __future__ import annotations

import pickle
import threading
from typing import Any, Dict, List, Optional, Tuple

from ..config import MODEL_PATH, env_flag
from .features import (
    DESK_THROUGHPUT_PER_HOUR,
    LUNCH_CAPACITY_DROP,
    LUNCH_STAGGER_CAPACITY_DROP,
    BranchContext,
    build_context,
    feature_row,
    format_slot,
    lunch_overlap,
    role_wait_row,
)
from .synthetic_data import expected_footfall

OVERLOAD_QUEUE = 6
OVERLOAD_WAIT = 15
SLA_MINS = {"Senior": 10, "Priority": 10, "Retail": 15}
MAX_RECOMMENDATIONS = 4

# Monthly playbook from bank_sop.md section 3: (from_role, to_role) moves preferred per phase.
PHASE_PLAYBOOK = {
    1: [("CSO", "Teller")],
    2: [("Teller", "CSO")],
    3: [("RM", "Loan Officer"), ("Teller", "Loan Officer"), ("CSO", "Loan Officer")],
    4: [("Loan Officer", "RM")],
    5: [],
}

_MODEL_LOCK = threading.Lock()
_MODEL_CACHE: Dict[str, Any] = {"loaded": False, "artifact": None, "error": None}


# --------------------------------------------------------------------------- model


def _load_artifact() -> Optional[Dict[str, Any]]:
    """Load the trained model once; auto-train if missing (disable with AI_ENGINE_AUTOTRAIN=0)."""
    if _MODEL_CACHE["loaded"]:
        return _MODEL_CACHE["artifact"]
    with _MODEL_LOCK:
        if _MODEL_CACHE["loaded"]:
            return _MODEL_CACHE["artifact"]
        artifact = None
        try:
            if not MODEL_PATH.exists() and env_flag("AI_ENGINE_AUTOTRAIN", True):
                from .train_model import train_and_save

                train_and_save(verbose=False, fast=True)
            if MODEL_PATH.exists():
                with open(MODEL_PATH, "rb") as fh:
                    artifact = pickle.load(fh)
                if not isinstance(artifact, dict) or "model" not in artifact:
                    artifact = None  # legacy bare-model pickle: ignore, use heuristic
        except Exception as exc:  # sklearn missing, version mismatch, corrupt file...
            _MODEL_CACHE["error"] = f"{type(exc).__name__}: {exc}"
            artifact = None
        _MODEL_CACHE.update(loaded=True, artifact=artifact)
        return artifact


def reload_model() -> None:
    """Force a reload (e.g. after retraining while the server is running)."""
    _MODEL_CACHE.update(loaded=False, artifact=None, error=None)


def _predict_hour(ctx: BranchContext, hour: int, artifact: Optional[Dict[str, Any]]) -> Tuple[float, str]:
    row = feature_row(ctx, hour)
    if artifact is not None:
        try:
            features = artifact.get("features") or list(row.keys())
            pred = artifact["model"].predict([[row.get(f, 0.0) for f in features]])[0]
            footfall = float(pred[0])
            learned = set(artifact.get("learned_optional_features") or [])
            # If the training data never varied on a shock, apply its known multiplier manually.
            if ctx.upi_outage and "is_upi_outage" not in learned:
                footfall *= 1.35
            return footfall, "ml"
        except Exception:
            pass
    footfall = expected_footfall(ctx.phase_code, hour, ctx.post_holiday, ctx.upi_outage, ctx.deflection_rate)
    return footfall, "heuristic"


# --------------------------------------------------------------------------- forecast


def _forecast_hours(ctx: BranchContext) -> List[int]:
    """Next 4 full hours after current_time ('11:30 AM' -> 12, 13, 14, 15)."""
    start = int(ctx.now_hour) + 1
    start = min(max(start, 9), 14)  # keep the window inside banking hours (latest 2-5 PM)
    return [start + i for i in range(4)]


def _throughput(artifact: Optional[Dict[str, Any]]) -> float:
    """Guests one desk serves per hour: measured from visit_log when available."""
    value = ((artifact or {}).get("profile") or {}).get("throughput_per_desk_hour")
    return float(value) if value else DESK_THROUGHPUT_PER_HOUR


def _capacity(ctx: BranchContext, hour: int, throughput: float = DESK_THROUGHPUT_PER_HOUR) -> float:
    drop = LUNCH_STAGGER_CAPACITY_DROP if ctx.lunch_stagger else LUNCH_CAPACITY_DROP
    lunch = lunch_overlap(hour)
    return ctx.desk_staff * throughput * (1.0 - drop * lunch)


def build_forecast(ctx: BranchContext, artifact: Optional[Dict[str, Any]]) -> Tuple[List[Dict[str, Any]], str]:
    forecast = []
    engine = "ml" if artifact is not None else "heuristic"
    # Live backlog beyond a "healthy" queue spills into the next two hours.
    healthy_queue = 2 * max(1, len([c for c in ctx.counters if c.get("role") != "Floor Greeter"]))
    backlog = max(0, ctx.total_queue - healthy_queue)
    carry = [0.5, 0.25, 0.0, 0.0]
    for i, hour in enumerate(_forecast_hours(ctx)):
        footfall, source = _predict_hour(ctx, hour, artifact)
        if source != "ml":
            engine = "heuristic"
        footfall += backlog * carry[i]
        forecast.append(
            {
                "time_slot": format_slot(hour),
                "predicted_footfall": int(max(1, round(footfall))),
                "baseline_capacity": int(max(1, round(_capacity(ctx, hour, _throughput(artifact))))),
            }
        )
    return forecast, engine


def _peak_gap(forecast: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Slot with the largest footfall-over-capacity gap (only if over capacity)."""
    worst = max(forecast, key=lambda f: f["predicted_footfall"] - f["baseline_capacity"], default=None)
    if worst and worst["predicted_footfall"] > worst["baseline_capacity"]:
        return worst
    return None


# --------------------------------------------------------------------------- recommendations


def _first(name: str) -> str:
    return (name or "Staff").split()[0]


def _rec_id(action: str, staff_id: str, counter: str) -> str:
    # Deterministic id: stays the same across recalculations, so the backend's
    # "dismiss rec_id after approval" filter always removes the right card.
    return f"REC-{action}-{staff_id}-{counter}"


def _staff_at(ctx: BranchContext, counter_id: str) -> List[Dict[str, Any]]:
    return [s for s in ctx.roster if s.get("assigned_counter") == counter_id]


def _counter(ctx: BranchContext, counter_id: str) -> Optional[Dict[str, Any]]:
    return next((c for c in ctx.counters if c.get("id") == counter_id), None)


def _is_overloaded(c: Dict[str, Any]) -> bool:
    return int(c.get("queue_count", 0)) >= OVERLOAD_QUEUE or int(c.get("avg_wait_mins", 0)) >= OVERLOAD_WAIT


def _sla_risk_tokens(ctx: BranchContext, counter_id: str) -> List[Dict[str, Any]]:
    return [
        t
        for t in ctx.tokens
        if t.get("assigned_counter") == counter_id
        and t.get("status") == "Waiting"
        and int(t.get("wait_mins", 0)) >= SLA_MINS.get(t.get("segment", "Retail"), 15) - 2
        and t.get("segment") in ("Senior", "Priority")
    ]


def _donor_score(ctx: BranchContext, staff: Dict[str, Any], target_role: str) -> Optional[float]:
    home = _counter(ctx, staff.get("assigned_counter", ""))
    if home is None or _is_overloaded(home):
        return None
    # Already redeployed staff stay where the manager put them.
    if staff.get("current_role") != staff.get("primary_role"):
        return None
    if target_role not in (staff.get("skills") or []):
        return None
    queue, wait = int(home.get("queue_count", 0)), int(home.get("avg_wait_mins", 0))
    if queue > 3 or wait >= 10:
        return None
    is_greeter = staff.get("current_role") == "Floor Greeter"
    if is_greeter and ctx.phase_code == 5 and not ctx.upi_outage:
        return None  # month-end: greeter must keep deflecting
    score = 10.0 - queue * 2.0 - wait * 0.3
    if (staff.get("current_role"), target_role) in PHASE_PLAYBOOK.get(ctx.phase_code, []):
        score += 5.0
    if is_greeter:
        score -= 2.0 if ctx.upi_outage else 4.0
    return score


def _projected_wait(ctx: BranchContext, role: str, queue: int, wait: int, artifact: Optional[Dict[str, Any]]) -> Tuple[int, str]:
    """Wait after adding a second staff member to the counter. Uses the role-wait model's relative effect."""
    model = (artifact or {}).get("role_wait_model")
    if model is not None:
        try:
            hour = min(16, max(9, int(ctx.now_hour)))
            one, two = model.predict([role_wait_row(ctx, role, queue, 1, hour), role_wait_row(ctx, role, queue, 2, hour)])
            if one > 0.5 and two < one:
                return int(max(3, min(wait, round(wait * two / one)))), "model"
        except Exception:
            pass
    return max(4, round(wait * 0.55)), "rule"


def _walkaway_note(role: str, wait: int, artifact: Optional[Dict[str, Any]]) -> str:
    rates = (((artifact or {}).get("profile") or {}).get("walkaway_rate") or {}).get(role) or {}
    bucket = "0-10" if wait < 10 else "10-20" if wait < 20 else "20-30" if wait < 30 else "30+"
    rate = rates.get(bucket)
    if rate and rate >= 0.05:
        return f"; visit history shows {round(rate * 100)}% of {role} customers walk away at {bucket}m waits"
    return ""


def _cause_phrase(ctx: BranchContext) -> str:
    mods = ctx.modifier_phrase()
    return f"{ctx.phase_short}{' + ' + mods if mods else ''}"


def _reassign_recs(ctx: BranchContext, forecast: List[Dict[str, Any]], used: set, artifact: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
    recs = []
    targets = sorted(
        [c for c in ctx.counters if c.get("role") != "Floor Greeter" and _is_overloaded(c)],
        key=lambda c: (int(c.get("avg_wait_mins", 0)), int(c.get("queue_count", 0))),
        reverse=True,
    )
    peak = _peak_gap(forecast)
    for target in targets:
        role = target.get("role")
        candidates = []
        for staff in ctx.roster:
            if staff.get("staff_id") in used or staff.get("assigned_counter") == target.get("id"):
                continue
            score = _donor_score(ctx, staff, role)
            if score is not None:
                candidates.append((score, staff))
        if not candidates:
            continue
        _, donor = max(candidates, key=lambda x: x[0])
        used.add(donor["staff_id"])
        home = _counter(ctx, donor.get("assigned_counter", "")) or {}
        q, w = int(target.get("queue_count", 0)), int(target.get("avg_wait_mins", 0))
        projected, _how = _projected_wait(ctx, role, q, w, artifact)
        sla = _sla_risk_tokens(ctx, target.get("id"))
        severity = "High" if (w >= OVERLOAD_WAIT or q >= 8 or sla) else "Medium"
        reason = (
            f"{_cause_phrase(ctx)} pushed {role} {target.get('id')} to {q} guests ({w}m wait) "
            f"while {_first(donor.get('name'))}'s {donor.get('current_role')} desk {home.get('id', '')} has only "
            f"{home.get('queue_count', 0)} waiting. Moving them cuts the {role} wait to ~{projected}m"
        )
        if sla:
            reason += f" and protects {len(sla)} {sla[0].get('segment')} guest(s) near their 10m SLA"
        if peak:
            reason += f"; forecast peaks at {peak['predicted_footfall']} vs capacity {peak['baseline_capacity']} at {peak['time_slot']}"
        reason += _walkaway_note(role, w, artifact)
        recs.append(
            {
                "rec_id": _rec_id("REASSIGN", donor["staff_id"], target.get("id")),
                "severity": severity,
                "title": f"Reassign {_first(donor.get('name'))} ({donor.get('current_role')}) to {role} {target.get('id')}",
                "reason": reason + ".",
                "action_type": "REASSIGN",
                "staff_id": donor["staff_id"],
                "target_role": role,
                "target_counter": target.get("id"),
            }
        )
    return recs


def _greeter(ctx: BranchContext, used: set) -> Optional[Dict[str, Any]]:
    return next(
        (s for s in ctx.roster if s.get("current_role") == "Floor Greeter" and s.get("staff_id") not in used),
        None,
    )


def _deflect_rec(ctx: BranchContext, forecast: List[Dict[str, Any]], used: set) -> Optional[Dict[str, Any]]:
    greeter = _greeter(ctx, used)
    if greeter is None:
        return None
    gid, gcounter = greeter["staff_id"], greeter.get("assigned_counter", "C-5")

    if ctx.upi_outage:
        # Digital rails are down: deflection would bounce guests back. Open an assisted lane instead.
        if "CSO" in (greeter.get("skills") or []):
            used.add(gid)
            cso = next((c for c in ctx.counters if c.get("role") == "CSO"), None)
            target = cso.get("id") if cso else gcounter
            return {
                "rec_id": _rec_id("REASSIGN", gid, target),
                "severity": "High",
                "title": f"Pause digital deflection: move {_first(greeter.get('name'))} to assisted CSO lane",
                "reason": (
                    "Digital/UPI Outage is converting app users into walk-ins; redirecting them to the app will fail. "
                    f"Use {_first(greeter.get('name'))}'s CSO skill to clear transfer and service requests manually."
                ),
                "action_type": "REASSIGN",
                "staff_id": gid,
                "target_role": "CSO",
                "target_counter": target,
            }
        return None

    routine_overload = any(
        c.get("role") in ("Teller", "CSO") and _is_overloaded(c) for c in ctx.counters
    )
    peak = _peak_gap(forecast)
    lunch_slot = next((f for f in forecast if f["time_slot"] == "01:00 PM"), None)
    lunch_crunch = bool(lunch_slot and lunch_slot["predicted_footfall"] > lunch_slot["baseline_capacity"] * 1.1)

    if ctx.phase_code == 5:
        title = "Enforce strict digital deflection at the lobby"
        reason = (
            "Days 26-31 Month-End Rush overloads every desk: Floor Greeter should route balance, passbook, "
            "transfer and certificate requests to the App/ATM/Passbook kiosk and freeze non-urgent back-office work"
        )
        severity = "High"
    elif routine_overload:
        title = "Divert routine walk-ins to digital channels"
        reason = (
            f"{_cause_phrase(ctx)} is clogging Teller/CSO desks with tasks that take under 60 seconds digitally; "
            "Floor Greeter should pre-screen the queue and send passbook, balance and small-transfer guests to kiosks"
        )
        severity = "Medium"
    elif lunch_crunch:
        title = "Pre-empt the 1:00 PM lunch-hour crunch"
        reason = (
            f"Forecast shows {lunch_slot['predicted_footfall']} walk-ins at 01:00 PM against capacity "
            f"{lunch_slot['baseline_capacity']} while breaks are staggered; Floor Greeter should push routine tasks to kiosks "
            "and breaks should be split into two waves"
        )
        severity = "Medium"
    elif peak and peak["predicted_footfall"] > peak["baseline_capacity"] * 1.2:
        title = f"Prepare for the {peak['time_slot']} surge"
        reason = (
            f"Forecast {peak['predicted_footfall']} walk-ins vs capacity {peak['baseline_capacity']} at {peak['time_slot']}; "
            "start digital deflection at the entrance before queues form"
        )
        severity = "Low"
    else:
        return None

    used.add(gid)
    return {
        "rec_id": _rec_id("DEFLECT", gid, gcounter),
        "severity": severity,
        "title": title,
        "reason": reason + ".",
        "action_type": "DEFLECT",
        # No-op target (greeter stays put) so a 1-click approve via /staff/reassign is safe.
        "staff_id": gid,
        "target_role": greeter.get("current_role", "Floor Greeter"),
        "target_counter": gcounter,
    }


def _approval_block_rec(ctx: BranchContext, used: set) -> Optional[Dict[str, Any]]:
    if ctx.phase_code != 4:
        return None
    rm = next((s for s in ctx.roster if s.get("current_role") == "RM"), None)
    if rm is None:
        return None
    desk = _counter(ctx, rm.get("assigned_counter", "")) or {}
    return {
        "rec_id": _rec_id("APPROVAL_BLOCK", rm["staff_id"], rm.get("assigned_counter", "")),
        "severity": "High" if _is_overloaded(desk) else "Medium",
        "title": "Schedule a 2-hr Manager dual-authorization block",
        "reason": (
            f"Days 21-25 SME Pre-Closing: vendor, GST and payroll settlements at RM desk {desk.get('id', '')} "
            f"({desk.get('queue_count', 0)} waiting, {desk.get('avg_wait_mins', 0)}m) need dual sign-off for amounts "
            "of Rs 10L and above; a dedicated approval window stops them blocking the desk."
        ),
        "action_type": "APPROVAL_BLOCK",
        "staff_id": rm["staff_id"],
        "target_role": rm.get("current_role", "RM"),
        "target_counter": rm.get("assigned_counter", ""),
    }


def build_recommendations(ctx: BranchContext, forecast: List[Dict[str, Any]], artifact: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
    used: set = set()
    recs: List[Dict[str, Any]] = []
    if ctx.upi_outage:
        outage = _deflect_rec(ctx, forecast, used)
        if outage:
            recs.append(outage)
    recs.extend(_reassign_recs(ctx, forecast, used, artifact))
    for builder in (lambda: _approval_block_rec(ctx, used), lambda: _deflect_rec(ctx, forecast, used)):
        rec = builder()
        if rec and all(r["rec_id"] != rec["rec_id"] for r in recs):
            recs.append(rec)
    order = {"High": 0, "Medium": 1, "Low": 2}
    recs.sort(key=lambda r: order.get(r["severity"], 3))
    return recs[:MAX_RECOMMENDATIONS]


# --------------------------------------------------------------------------- public API


def _minimal_payload(state_dict: Dict[str, Any], error: str) -> Dict[str, Any]:
    staff = len((state_dict or {}).get("staff_roster") or []) or 5
    cap = max(6, (staff - 1) * 6)
    slots = ["12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM"]
    return {
        "forecast_4hr": [
            {"time_slot": s, "predicted_footfall": cap, "baseline_capacity": int(cap * (0.6 if s == "01:00 PM" else 1))}
            for s in slots
        ],
        "recommendations": [],
        "meta": {"engine": "safe-fallback", "error": error},
    }


def predict_branch_load(state_dict: Dict[str, Any]) -> Dict[str, Any]:
    """Forecast the next 4 hours and recommend staff moves. Never raises."""
    try:
        ctx = build_context(state_dict)
        artifact = _load_artifact()
        forecast, engine = build_forecast(ctx, artifact)
        recs = build_recommendations(ctx, forecast, artifact)
        meta = {
            "engine": engine,
            "phase_code": ctx.phase_code,
            "modifiers_detected": ctx.modifier_phrase(),
            "deflection_rate_est": ctx.deflection_rate,
        }
        if artifact is not None:
            meta.update(
                model=artifact.get("model_name"),
                data_source=artifact.get("data_source"),
                metrics=artifact.get("metrics"),
                role_wait_metrics=artifact.get("role_wait_metrics"),
            )
        elif _MODEL_CACHE.get("error"):
            meta["model_error"] = _MODEL_CACHE["error"]
        return {"forecast_4hr": forecast, "recommendations": recs, "meta": meta}
    except Exception as exc:  # absolute last line of defence for the live demo
        return _minimal_payload(state_dict, f"{type(exc).__name__}: {exc}")
