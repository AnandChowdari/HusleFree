"""Predictor exporting `predict_branch_load(state_dict)` for backend live state."""

from typing import Any, Dict, List


def predict_branch_load(state_dict: Dict[str, Any]) -> Dict[str, List[Dict[str, Any]]]:
    """Forecast 4-hour footfall vs capacity and synthesize staff reassignment recommendations.

    Returns:
        {
            "forecast_4hr": [{"time_slot": str, "predicted_footfall": int, "baseline_capacity": int}],
            "recommendations": [...]
        }
    """
    counters = state_dict.get("counters", [])
    staff_roster = state_dict.get("staff_roster", [])
    timeline_phase = state_dict.get("timeline_phase", "Days 1-5: Salary & Pension Surge")
    modifiers = state_dict.get("active_modifiers", [])

    active_staff = max(1, len(staff_roster) - 1)  # Floor greeter does not clear desk queue directly
    baseline_capacity = max(15, active_staff * 6)
    total_queue = sum(c.get("queue_count", 0) for c in counters)

    spike_factor = 1.25 if modifiers else 1.0
    if "Days 26-31" in timeline_phase or "Days 1-5" in timeline_phase:
        spike_factor += 0.15

    slots = ["12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM"]
    multipliers = [1.05, 1.22, 1.15, 0.92]
    forecast_4hr = []
    for idx, slot in enumerate(slots):
        predicted = int(round((18 + total_queue * 0.65) * multipliers[idx] * spike_factor))
        cap = int(round(baseline_capacity * (0.7 if "01:00" in slot else 1.0)))
        forecast_4hr.append(
            {
                "time_slot": slot,
                "predicted_footfall": max(10, predicted),
                "baseline_capacity": max(12, cap),
            }
        )

    recommendations: List[Dict[str, Any]] = []
    overloaded = [c for c in counters if c.get("queue_count", 0) >= 6 or c.get("avg_wait_mins", 0) >= 15]
    underutilized = [c for c in counters if c.get("queue_count", 0) <= 2 and c.get("role") != "Floor Greeter"]

    if overloaded and underutilized:
        target_counter = overloaded[0]
        source_counter = underutilized[0]
        source_staff = next(
            (s for s in staff_roster if s.get("staff_id") == source_counter.get("staff_id")),
            None,
        )
        if source_staff and target_counter.get("role") in source_staff.get("skills", []):
            recommendations.append(
                {
                    "rec_id": "REC-1",
                    "severity": "High",
                    "title": f"Reassign {source_staff['name'].split()[0]} ({source_staff['current_role']}) to {target_counter['role']} {target_counter['id']}",
                    "reason": (
                        f"{timeline_phase} pushed {target_counter['name']} ({target_counter['role']}) "
                        f"to {target_counter['queue_count']} guests ({target_counter['avg_wait_mins']}m wait) "
                        f"while {source_counter['name']} load is low ({source_counter['queue_count']} waiting)."
                    ),
                    "action_type": "REASSIGN",
                    "staff_id": source_staff["staff_id"],
                    "target_role": target_counter["role"],
                    "target_counter": target_counter["id"],
                }
            )

    if "Days 21-25" in timeline_phase:
        recommendations.append(
            {
                "rec_id": "REC-2",
                "severity": "Medium",
                "title": "Schedule 2-Hr SME Dual-Authorization Block",
                "reason": "Days 21-25 SME & Commercial Pre-Closing requires faster manager sign-offs on vendor/GST payouts.",
                "action_type": "APPROVAL_BLOCK",
                "staff_id": "EMP-04",
                "target_role": "RM",
                "target_counter": "C-4",
            }
        )

    return {
        "forecast_4hr": forecast_4hr,
        "recommendations": recommendations,
    }
