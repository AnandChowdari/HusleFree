"""FastAPI Backend for Intelligent Branch Service Load and Customer Experience Optimizer.

Strictly adheres to CONTEXT.md API contract and safely integrates `ai_engine/` when available.
"""

from copy import deepcopy
from pathlib import Path
from typing import Any, Dict, List, Optional
import sys

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

try:
    from ai_engine.ml.predictor import predict_branch_load
except Exception:  # pragma: no cover - safe startup fallback
    predict_branch_load = None

try:
    from ai_engine.rag.rag_assistant import process_guest_query
except Exception:  # pragma: no cover - safe startup fallback
    process_guest_query = None


SOP_PATH = ROOT_DIR / "data" / "bank_sop.md"


def load_sop_text() -> str:
    if SOP_PATH.exists():
        return SOP_PATH.read_text(encoding="utf-8")
    return ""


app = FastAPI(
    title="Branch Service Load & CX Optimizer API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class KioskAskRequest(BaseModel):
    query: str = Field(..., min_length=1)
    guest_name: str = Field(default="Walk-in Guest")
    segment: str = Field(default="Retail")


class StaffReassignRequest(BaseModel):
    staff_id: str
    new_role: str
    new_counter: str
    rec_id: Optional[str] = None


class TokenCompleteRequest(BaseModel):
    token_id: str


SCENARIOS: Dict[str, Dict[str, Any]] = {
    "salary_rush": {
        "timeline_phase": "Days 1-5: Salary & Pension Surge",
        "active_modifiers": ["Post-Holiday Spike"],
        "digital_deflected_count": 27,
        "counters": [
            {"id": "C-1", "name": "Counter 1", "role": "Teller", "staff_name": "Ravi Kumar", "staff_id": "EMP-01", "queue_count": 8, "avg_wait_mins": 19, "status": "Overloaded"},
            {"id": "C-2", "name": "Counter 2", "role": "CSO", "staff_name": "Priya Nair", "staff_id": "EMP-02", "queue_count": 2, "avg_wait_mins": 5, "status": "Normal"},
            {"id": "C-3", "name": "Counter 3", "role": "Loan Officer", "staff_name": "Arjun Mehta", "staff_id": "EMP-03", "queue_count": 4, "avg_wait_mins": 11, "status": "Busy"},
            {"id": "C-4", "name": "Counter 4", "role": "RM", "staff_name": "Sneha Rao", "staff_id": "EMP-04", "queue_count": 2, "avg_wait_mins": 6, "status": "Normal"},
            {"id": "C-5", "name": "Lobby Zone", "role": "Floor Greeter", "staff_name": "Vikram Das", "staff_id": "EMP-05", "queue_count": 2, "avg_wait_mins": 3, "status": "Normal"},
        ],
        "tokens": [
            {"token_id": "T-101", "guest_name": "Suresh Reddy", "segment": "Retail", "intent": "Home Loan Inquiry", "is_digital_eligible": False, "assigned_counter": "C-3", "wait_mins": 12, "status": "Waiting", "rag_staff_brief": "Seeking ₹25L home loan; confirmed carrying PAN, Aadhaar & 6-mo salary slips."},
            {"token_id": "T-102", "guest_name": "Lakshmi Devi", "segment": "Senior", "intent": "Pension & Cash Withdrawal", "is_digital_eligible": False, "assigned_counter": "C-1", "wait_mins": 18, "status": "Waiting", "rag_staff_brief": "Senior citizen pension cash withdrawal ₹35,000; carrying PPO & passbook."},
            {"token_id": "T-103", "guest_name": "Rohan Verma", "segment": "Retail", "intent": "Bulk Salary Cash Deposit", "is_digital_eligible": False, "assigned_counter": "C-1", "wait_mins": 19, "status": "Waiting", "rag_staff_brief": "Cash deposit ₹85,000; PAN verified via Kiosk pre-check."},
            {"token_id": "T-104", "guest_name": "Meera Iyer", "segment": "Priority", "intent": "FD Renewal & Wealth Review", "is_digital_eligible": False, "assigned_counter": "C-4", "wait_mins": 6, "status": "In Service", "rag_staff_brief": "Priority client renewing ₹12L FD; requested senior-rate comparison."},
        ],
    },
    "normal": {
        "timeline_phase": "Days 11-20: Mid-Month Steady State",
        "active_modifiers": [],
        "digital_deflected_count": 31,
        "counters": [
            {"id": "C-1", "name": "Counter 1", "role": "Teller", "staff_name": "Ravi Kumar", "staff_id": "EMP-01", "queue_count": 3, "avg_wait_mins": 7, "status": "Normal"},
            {"id": "C-2", "name": "Counter 2", "role": "CSO", "staff_name": "Priya Nair", "staff_id": "EMP-02", "queue_count": 3, "avg_wait_mins": 8, "status": "Normal"},
            {"id": "C-3", "name": "Counter 3", "role": "Loan Officer", "staff_name": "Arjun Mehta", "staff_id": "EMP-03", "queue_count": 2, "avg_wait_mins": 9, "status": "Normal"},
            {"id": "C-4", "name": "Counter 4", "role": "RM", "staff_name": "Sneha Rao", "staff_id": "EMP-04", "queue_count": 2, "avg_wait_mins": 6, "status": "Normal"},
            {"id": "C-5", "name": "Lobby Zone", "role": "Floor Greeter", "staff_name": "Vikram Das", "staff_id": "EMP-05", "queue_count": 1, "avg_wait_mins": 2, "status": "Normal"},
        ],
        "tokens": [
            {"token_id": "T-201", "guest_name": "Kiran Patel", "segment": "Retail", "intent": "KYC Update", "is_digital_eligible": False, "assigned_counter": "C-2", "wait_mins": 7, "status": "Waiting", "rag_staff_brief": "Address KYC update; carrying original Aadhaar & PAN."},
            {"token_id": "T-202", "guest_name": "Divya Menon", "segment": "Priority", "intent": "Portfolio Advisory", "is_digital_eligible": False, "assigned_counter": "C-4", "wait_mins": 5, "status": "In Service", "rag_staff_brief": "Priority client reviewing mutual fund SIP allocation."},
        ],
    },
    "emi_cycle": {
        "timeline_phase": "Days 6-10: EMI, Rent & Bill Cycle",
        "active_modifiers": ["NACH Clearing Surge"],
        "digital_deflected_count": 24,
        "counters": [
            {"id": "C-1", "name": "Counter 1", "role": "Teller", "staff_name": "Ravi Kumar", "staff_id": "EMP-01", "queue_count": 2, "avg_wait_mins": 5, "status": "Normal"},
            {"id": "C-2", "name": "Counter 2", "role": "CSO", "staff_name": "Priya Nair", "staff_id": "EMP-02", "queue_count": 9, "avg_wait_mins": 21, "status": "Overloaded"},
            {"id": "C-3", "name": "Counter 3", "role": "Loan Officer", "staff_name": "Arjun Mehta", "staff_id": "EMP-03", "queue_count": 4, "avg_wait_mins": 12, "status": "Busy"},
            {"id": "C-4", "name": "Counter 4", "role": "RM", "staff_name": "Sneha Rao", "staff_id": "EMP-04", "queue_count": 2, "avg_wait_mins": 6, "status": "Normal"},
            {"id": "C-5", "name": "Lobby Zone", "role": "Floor Greeter", "staff_name": "Vikram Das", "staff_id": "EMP-05", "queue_count": 2, "avg_wait_mins": 3, "status": "Normal"},
        ],
        "tokens": [
            {"token_id": "T-301", "guest_name": "Amitabh Joshi", "segment": "Retail", "intent": "Failed EMI Auto-Debit Dispute", "is_digital_eligible": False, "assigned_counter": "C-2", "wait_mins": 20, "status": "Waiting", "rag_staff_brief": "NACH EMI bounce clarification; carrying loan ID & SMS bounce alert."},
            {"token_id": "T-302", "guest_name": "Neha Kapoor", "segment": "Retail", "intent": "Outstation Cheque Clearing", "is_digital_eligible": False, "assigned_counter": "C-2", "wait_mins": 18, "status": "Waiting", "rag_staff_brief": "Rent cheque deposit ₹48,000; PAN and cheque leaf verified."},
        ],
    },
    "mid_month": {
        "timeline_phase": "Days 11-20: Mid-Month Advisory Wave",
        "active_modifiers": ["Lunch-Hour Stagger"],
        "digital_deflected_count": 29,
        "counters": [
            {"id": "C-1", "name": "Counter 1", "role": "Teller", "staff_name": "Ravi Kumar", "staff_id": "EMP-01", "queue_count": 2, "avg_wait_mins": 5, "status": "Normal"},
            {"id": "C-2", "name": "Counter 2", "role": "CSO", "staff_name": "Priya Nair", "staff_id": "EMP-02", "queue_count": 3, "avg_wait_mins": 7, "status": "Normal"},
            {"id": "C-3", "name": "Counter 3", "role": "Loan Officer", "staff_name": "Arjun Mehta", "staff_id": "EMP-03", "queue_count": 7, "avg_wait_mins": 24, "status": "Overloaded"},
            {"id": "C-4", "name": "Counter 4", "role": "RM", "staff_name": "Sneha Rao", "staff_id": "EMP-04", "queue_count": 2, "avg_wait_mins": 7, "status": "Normal"},
            {"id": "C-5", "name": "Lobby Zone", "role": "Floor Greeter", "staff_name": "Vikram Das", "staff_id": "EMP-05", "queue_count": 2, "avg_wait_mins": 3, "status": "Normal"},
        ],
        "tokens": [
            {"token_id": "T-401", "guest_name": "Suresh Reddy", "segment": "Retail", "intent": "Home Loan Consultation", "is_digital_eligible": False, "assigned_counter": "C-3", "wait_mins": 22, "status": "Waiting", "rag_staff_brief": "₹40L Home Loan sanction review; PAN, Aadhaar & 6-mo payslips verified."},
            {"token_id": "T-402", "guest_name": "Pooja Kulkarni", "segment": "Priority", "intent": "Education Loan Advisory", "is_digital_eligible": False, "assigned_counter": "C-3", "wait_mins": 16, "status": "Waiting", "rag_staff_brief": "Overseas education loan; carrying admission offer & co-applicant ITR."},
        ],
    },
    "sme_cycle": {
        "timeline_phase": "Days 21-25: SME & Commercial Pre-Closing",
        "active_modifiers": ["Dual-Authorization Bottleneck"],
        "digital_deflected_count": 22,
        "counters": [
            {"id": "C-1", "name": "Counter 1", "role": "Teller", "staff_name": "Ravi Kumar", "staff_id": "EMP-01", "queue_count": 4, "avg_wait_mins": 10, "status": "Busy"},
            {"id": "C-2", "name": "Counter 2", "role": "CSO", "staff_name": "Priya Nair", "staff_id": "EMP-02", "queue_count": 2, "avg_wait_mins": 6, "status": "Normal"},
            {"id": "C-3", "name": "Counter 3", "role": "Loan Officer", "staff_name": "Arjun Mehta", "staff_id": "EMP-03", "queue_count": 3, "avg_wait_mins": 9, "status": "Normal"},
            {"id": "C-4", "name": "Counter 4", "role": "RM", "staff_name": "Sneha Rao", "staff_id": "EMP-04", "queue_count": 7, "avg_wait_mins": 20, "status": "Overloaded"},
            {"id": "C-5", "name": "Lobby Zone", "role": "Floor Greeter", "staff_name": "Vikram Das", "staff_id": "EMP-05", "queue_count": 2, "avg_wait_mins": 3, "status": "Normal"},
        ],
        "tokens": [
            {"token_id": "T-501", "guest_name": "Apex Logistics Pvt Ltd", "segment": "Priority", "intent": "Vendor GST & Payroll RTGS", "is_digital_eligible": False, "assigned_counter": "C-4", "wait_mins": 19, "status": "Waiting", "rag_staff_brief": "SME batch settlement ₹18.5L; GST & dual-auth board letter verified."},
        ],
    },
    "month_end": {
        "timeline_phase": "Days 26-31: Month-End Closing & Target Rush",
        "active_modifiers": ["Lunch-Hour Stagger", "Post-Holiday Spike"],
        "digital_deflected_count": 35,
        "counters": [
            {"id": "C-1", "name": "Counter 1", "role": "Teller", "staff_name": "Ravi Kumar", "staff_id": "EMP-01", "queue_count": 9, "avg_wait_mins": 22, "status": "Overloaded"},
            {"id": "C-2", "name": "Counter 2", "role": "CSO", "staff_name": "Priya Nair", "staff_id": "EMP-02", "queue_count": 6, "avg_wait_mins": 16, "status": "Overloaded"},
            {"id": "C-3", "name": "Counter 3", "role": "Loan Officer", "staff_name": "Arjun Mehta", "staff_id": "EMP-03", "queue_count": 6, "avg_wait_mins": 18, "status": "Overloaded"},
            {"id": "C-4", "name": "Counter 4", "role": "RM", "staff_name": "Sneha Rao", "staff_id": "EMP-04", "queue_count": 4, "avg_wait_mins": 12, "status": "Busy"},
            {"id": "C-5", "name": "Lobby Zone", "role": "Floor Greeter", "staff_name": "Vikram Das", "staff_id": "EMP-05", "queue_count": 3, "avg_wait_mins": 4, "status": "Normal"},
        ],
        "tokens": [
            {"token_id": "T-601", "guest_name": "Bharat Traders", "segment": "Priority", "intent": "Commercial Closing Deposit", "is_digital_eligible": False, "assigned_counter": "C-1", "wait_mins": 21, "status": "Waiting", "rag_staff_brief": "Month-end cash deposit ₹2.4L; PAN & commercial challan verified."},
            {"token_id": "T-602", "guest_name": "Kavita Deshmukh", "segment": "Senior", "intent": "FD Renewal & TDS Form 15H", "is_digital_eligible": False, "assigned_counter": "C-2", "wait_mins": 15, "status": "Waiting", "rag_staff_brief": "Senior citizen Form 15H + FD renewal; Aadhaar & PAN ready."},
        ],
    },
}

# Extra demo scenario: Days 1-5 surge with the Digital/UPI rails down (app users walk in).
SCENARIOS["upi_outage"] = deepcopy(SCENARIOS["salary_rush"])
SCENARIOS["upi_outage"].update({"active_modifiers": ["Digital/UPI Outage"], "digital_deflected_count": 9})
for _c in SCENARIOS["upi_outage"]["counters"]:
    if _c["id"] == "C-2":
        _c.update({"queue_count": 6, "avg_wait_mins": 16, "status": "Overloaded"})

VALID_ROLES = {"Teller", "CSO", "Loan Officer", "RM", "Floor Greeter"}
VALID_SEGMENTS = {"Retail", "Priority", "Senior"}
SEGMENT_PRIORITY = {"Senior": 0, "Priority": 1, "Retail": 2}
STATUS_ORDER = {"In Service": 0, "Waiting": 1, "Completed": 2}


def _sort_tokens(tokens: List[Dict[str, Any]]) -> None:
    """In Service first, then Waiting by segment priority (Senior > Priority > Retail) and longest wait."""
    tokens.sort(key=lambda t: (
        STATUS_ORDER.get(t.get("status"), 3),
        SEGMENT_PRIORITY.get(t.get("segment"), 2),
        -int(t.get("wait_mins", 0)),
    ))


DEFAULT_ROSTER: List[Dict[str, Any]] = [
    {"staff_id": "EMP-01", "name": "Ravi Kumar", "primary_role": "Teller", "current_role": "Teller", "assigned_counter": "C-1", "skills": ["Teller", "CSO"]},
    {"staff_id": "EMP-02", "name": "Priya Nair", "primary_role": "CSO", "current_role": "CSO", "assigned_counter": "C-2", "skills": ["CSO", "Teller", "Loan Officer"]},
    {"staff_id": "EMP-03", "name": "Arjun Mehta", "primary_role": "Loan Officer", "current_role": "Loan Officer", "assigned_counter": "C-3", "skills": ["Loan Officer", "RM"]},
    {"staff_id": "EMP-04", "name": "Sneha Rao", "primary_role": "RM", "current_role": "RM", "assigned_counter": "C-4", "skills": ["RM", "Loan Officer"]},
    {"staff_id": "EMP-05", "name": "Vikram Das", "primary_role": "Floor Greeter", "current_role": "Floor Greeter", "assigned_counter": "C-5", "skills": ["Floor Greeter", "CSO"]},
]


def _counter_status(queue_count: int, avg_wait: int) -> str:
    if queue_count >= 6 or avg_wait >= 15:
        return "Overloaded"
    if queue_count >= 4 or avg_wait >= 10:
        return "Busy"
    return "Normal"


def _recalculate_derived_state(state: Dict[str, Any], dismissed_rec_id: Optional[str] = None) -> Dict[str, Any]:
    counters = state["counters"]
    for c in counters:
        c["status"] = _counter_status(c["queue_count"], c["avg_wait_mins"])

    _sort_tokens(state["tokens"])
    active_tokens = [t for t in state["tokens"] if t["status"] != "Completed"]
    total_queue = sum(c["queue_count"] for c in counters)
    avg_wait = round(sum(c["avg_wait_mins"] for c in counters) / max(1, len(counters)))
    sla_breaches = sum(1 for c in counters if c["avg_wait_mins"] >= 15) + sum(
        1 for t in active_tokens if t["wait_mins"] >= 15
    )

    state["kpis"]["total_in_queue"] = total_queue
    state["kpis"]["avg_wait_mins"] = avg_wait
    state["kpis"]["active_staff_count"] = len(state["staff_roster"])
    state["kpis"]["sla_breach_count"] = max(0, sla_breaches)

    ml_out = None
    if predict_branch_load is not None:
        try:
            ml_out = predict_branch_load(state)
        except Exception:  # never let the ML layer break /state
            ml_out = None
    if ml_out:
        state["forecast_4hr"] = ml_out.get("forecast_4hr", state["forecast_4hr"])
        recs = ml_out.get("recommendations", [])
        if dismissed_rec_id:
            recs = [r for r in recs if r.get("rec_id") != dismissed_rec_id]
        state["recommendations"] = recs
    elif dismissed_rec_id:
        state["recommendations"] = [
            r for r in state["recommendations"] if r.get("rec_id") != dismissed_rec_id
        ]

    return state


def _build_state(scenario_key: str) -> Dict[str, Any]:
    preset = SCENARIOS.get(scenario_key, SCENARIOS["salary_rush"])
    state: Dict[str, Any] = {
        "branch_info": {
            "branch_id": "BR-04",
            "branch_name": "Main Urban Branch",
            "current_time": "11:30 AM",
        },
        "timeline_phase": preset["timeline_phase"],
        "active_modifiers": list(preset["active_modifiers"]),
        "kpis": {
            "avg_wait_mins": 0,
            "total_in_queue": 0,
            "digital_deflected_count": preset["digital_deflected_count"],
            "active_staff_count": len(DEFAULT_ROSTER),
            "sla_breach_count": 0,
        },
        "counters": deepcopy(preset["counters"]),
        "staff_roster": deepcopy(DEFAULT_ROSTER),
        "tokens": deepcopy(preset["tokens"]),
        "recommendations": [],
        "forecast_4hr": [],
    }
    return _recalculate_derived_state(state)


LIVE_STATE: Dict[str, Any] = _build_state("salary_rush")
TOKEN_SEQ = 700


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/state")
def get_state() -> Dict[str, Any]:
    return LIVE_STATE


@app.post("/simulate/{scenario}")
def simulate_scenario(scenario: str) -> Dict[str, Any]:
    global LIVE_STATE
    if scenario not in SCENARIOS:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown scenario '{scenario}'. Valid options: {list(SCENARIOS.keys())}",
        )
    LIVE_STATE = _build_state(scenario)
    return LIVE_STATE


@app.post("/kiosk/ask")
def kiosk_ask(req: KioskAskRequest) -> Dict[str, Any]:
    global TOKEN_SEQ
    if req.segment not in VALID_SEGMENTS:
        req.segment = "Retail"
    sop_text = load_sop_text()

    rag_result = None
    if process_guest_query is not None:
        try:
            rag_result = process_guest_query(
                query=req.query,
                guest_name=req.guest_name,
                segment=req.segment,
                sop_text=sop_text,
                live_state=LIVE_STATE,
            )
        except Exception:  # never let the RAG layer break /kiosk/ask
            rag_result = None
    if not rag_result:
        rag_result = {
            "is_digital_eligible": "balance" in req.query.lower() or "statement" in req.query.lower(),
            "intent": "General Branch Inquiry",
            "reply_text": "Triaged your request. Please proceed to your assigned counter.",
            "redirect_channel": "CSO Counter",
            "redirect_steps": ["Proceed to Counter 2 with your Aadhaar/PAN."],
            "recommended_role": "CSO",
            "rag_staff_brief": f"{req.segment} guest {req.guest_name}: {req.query}",
        }

    if rag_result.get("is_digital_eligible"):
        LIVE_STATE["kpis"]["digital_deflected_count"] += 1
        return {
            "reply_text": rag_result["reply_text"],
            "is_digital_eligible": True,
            "redirect_channel": rag_result["redirect_channel"],
            "redirect_steps": rag_result["redirect_steps"],
            "token_assigned": None,
        }

    # Route to least-loaded counter matching recommended_role (or fallback least-loaded counter)
    target_role = rag_result.get("recommended_role", "CSO")
    matching = [c for c in LIVE_STATE["counters"] if c["role"] == target_role]
    candidates = matching if matching else [c for c in LIVE_STATE["counters"] if c["role"] != "Floor Greeter"]
    chosen_counter = min(candidates, key=lambda c: c["queue_count"])

    TOKEN_SEQ += 1
    wait_estimate = max(3, chosen_counter["avg_wait_mins"] + (2 if req.segment == "Retail" else -2))
    new_token = {
        "token_id": f"T-{TOKEN_SEQ}",
        "guest_name": req.guest_name,
        "segment": req.segment,
        "intent": rag_result.get("intent", "Branch Service"),
        "is_digital_eligible": False,
        "assigned_counter": chosen_counter["id"],
        "wait_mins": wait_estimate,
        "status": "Waiting",
        "rag_staff_brief": rag_result.get("rag_staff_brief", req.query),
    }

    LIVE_STATE["tokens"].append(new_token)  # _recalculate_derived_state applies priority ordering
    chosen_counter["queue_count"] += 1
    chosen_counter["avg_wait_mins"] += 2
    _recalculate_derived_state(LIVE_STATE)

    return {
        "reply_text": rag_result["reply_text"],
        "is_digital_eligible": False,
        "redirect_channel": f"{chosen_counter['name']} ({chosen_counter['role']})",
        "redirect_steps": rag_result["redirect_steps"],
        "token_assigned": new_token,
    }


@app.post("/staff/reassign")
def reassign_staff(req: StaffReassignRequest) -> Dict[str, Any]:
    staff = next((s for s in LIVE_STATE["staff_roster"] if s["staff_id"] == req.staff_id), None)
    if not staff:
        raise HTTPException(status_code=404, detail=f"Staff '{req.staff_id}' not found.")

    old_counter = next((c for c in LIVE_STATE["counters"] if c["staff_id"] == req.staff_id), None)
    target_counter = next((c for c in LIVE_STATE["counters"] if c["id"] == req.new_counter), None)
    if not target_counter:
        raise HTTPException(status_code=404, detail=f"Counter '{req.new_counter}' not found.")

    if req.new_role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role '{req.new_role}'. Valid: {sorted(VALID_ROLES)}")

    staff["current_role"] = req.new_role
    staff["assigned_counter"] = req.new_counter

    # Update counter staffing and absorb overflow queue smoothly
    if old_counter and old_counter["id"] != target_counter["id"]:
        target_counter["staff_id"] = staff["staff_id"]
        target_counter["staff_name"] = f"{target_counter['staff_name']} + {staff['name'].split()[0]}"
        remaining = [s for s in LIVE_STATE["staff_roster"] if s["assigned_counter"] == old_counter["id"]]
        if remaining:
            old_counter["staff_id"], old_counter["staff_name"] = remaining[0]["staff_id"], remaining[0]["name"]
        else:
            old_counter["staff_id"], old_counter["staff_name"] = "", "Unstaffed"
            # Unattended guests are re-routed to the next counter of the same role (or stay queued).
            sibling = next((c for c in LIVE_STATE["counters"] if c["role"] == old_counter["role"] and c["id"] != old_counter["id"] and c.get("staff_id")), None)
            if sibling and old_counter["queue_count"]:
                sibling["queue_count"] += old_counter["queue_count"]
                for t in LIVE_STATE["tokens"]:
                    if t["assigned_counter"] == old_counter["id"] and t["status"] == "Waiting":
                        t["assigned_counter"] = sibling["id"]
                old_counter["queue_count"], old_counter["avg_wait_mins"] = 0, 0
        moved_load = max(0, target_counter["queue_count"] // 2)
        target_counter["queue_count"] = max(1, target_counter["queue_count"] - moved_load)
        target_counter["avg_wait_mins"] = max(4, round(target_counter["avg_wait_mins"] * 0.55))
        old_counter["queue_count"] = max(0, old_counter["queue_count"])
    else:
        target_counter["role"] = req.new_role
        target_counter["avg_wait_mins"] = max(4, round(target_counter["avg_wait_mins"] * 0.7))

    _recalculate_derived_state(LIVE_STATE, dismissed_rec_id=req.rec_id)
    return LIVE_STATE


@app.post("/token/complete")
def complete_token(req: TokenCompleteRequest) -> Dict[str, Any]:
    token = next((t for t in LIVE_STATE["tokens"] if t["token_id"] == req.token_id), None)
    if not token:
        raise HTTPException(status_code=404, detail=f"Token '{req.token_id}' not found.")

    if token["status"] != "Completed":
        token["status"] = "Completed"
        counter = next((c for c in LIVE_STATE["counters"] if c["id"] == token["assigned_counter"]), None)
        if counter:
            counter["queue_count"] = max(0, counter["queue_count"] - 1)
            counter["avg_wait_mins"] = max(2, counter["avg_wait_mins"] - 2)
            serving = any(t["assigned_counter"] == counter["id"] and t["status"] == "In Service" for t in LIVE_STATE["tokens"])
            if not serving:
                waiting = [t for t in LIVE_STATE["tokens"] if t["assigned_counter"] == counter["id"] and t["status"] == "Waiting"]
                if waiting:
                    nxt = min(waiting, key=lambda t: (SEGMENT_PRIORITY.get(t["segment"], 2), -t["wait_mins"]))
                    nxt["status"] = "In Service"

    _recalculate_derived_state(LIVE_STATE)
    return LIVE_STATE
