"""Smoke test: python ai_engine/tests/smoke_test.py   (add --llm to also hit Gemini/Groq)."""

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
if "--llm" not in sys.argv:
    os.environ["RAG_DISABLE_LLM"] = "1"

from ai_engine.ml.predictor import predict_branch_load  # noqa: E402
from ai_engine.rag.rag_assistant import process_guest_query  # noqa: E402
import backend.main as m  # noqa: E402

ROLES = {"Teller", "CSO", "Loan Officer", "RM", "Floor Greeter"}
REC_KEYS = {"rec_id", "severity", "title", "reason", "action_type", "staff_id", "target_role", "target_counter"}
RAG_KEYS = {"is_digital_eligible", "intent", "reply_text", "redirect_channel", "redirect_steps", "recommended_role", "rag_staff_brief"}
SOP = (ROOT / "data" / "bank_sop.md").read_text(encoding="utf-8")
fails = []

for name in m.SCENARIOS:
    out = predict_branch_load(m._build_state(name))
    assert len(out["forecast_4hr"]) == 4 and all(set(f) == {"time_slot", "predicted_footfall", "baseline_capacity"} for f in out["forecast_4hr"])
    for r in out["recommendations"]:
        assert set(r) == REC_KEYS and r["severity"] in {"High", "Medium", "Low"} and r["action_type"] in {"REASSIGN", "DEFLECT", "APPROVAL_BLOCK"}
    print(f"[ml] {name:<12} engine={out['meta']['engine']:<9} recs={[r['title'] for r in out['recommendations']]}")

outage = m._build_state("salary_rush")
outage["active_modifiers"] = ["Digital/UPI Outage"]
print("[ml] outage       recs=", [r["title"] for r in predict_branch_load(outage)["recommendations"]])

# (query, segment, state, expected_digital, expected_role or None)
base = m._build_state("salary_rush")
CASES = [
    ("I want to check my last 5 transactions and print a mini statement", "Retail", base, True, None),
    ("passbook update karna hai", "Retail", base, True, None),
    ("transfer 20000 to my brother via NEFT", "Retail", base, True, None),
    ("transfer 20000 to my brother via UPI", "Retail", outage, False, "Teller"),
    ("send 5 lakh by RTGS", "Retail", base, False, "Teller"),
    ("I want a 25L home loan, I have PAN and Aadhaar", "Retail", base, False, "Loan Officer"),
    ("home loan inquiry", "Priority", base, False, "RM"),
    ("my EMI auto debit failed for my home loan", "Retail", base, False, "CSO"),
    ("deposit 85000 cash", "Retail", base, False, "Teller"),
    ("pension lena hai, jeevan pramaan hai mere paas", "Senior", base, False, "Teller"),
    ("mini statement chahiye", "Senior", base, False, "Floor Greeter"),
    ("KYC update, I forgot my PAN", "Retail", base, False, "CSO"),
    ("GST vendor settlement of 12 lakh for my company", "Priority", base, False, "RM"),
    ("forgot my ATM pin", "Retail", base, True, None),
    ("naya khata kholna hai", "Retail", base, False, "CSO"),
]
for q, seg, st, exp_dig, exp_role in CASES:
    r = process_guest_query(q, "Test Guest", seg, SOP, st)
    assert RAG_KEYS <= set(r) and isinstance(r["redirect_steps"], list) and r["recommended_role"] in ROLES
    ok = r["is_digital_eligible"] == exp_dig and (exp_role is None or r["recommended_role"] == exp_role)
    if not ok:
        fails.append(q)
    print(f"[rag] {'OK ' if ok else 'BAD'} {r['engine']:<6} {seg:<8} {q[:45]:<45} -> digital={r['is_digital_eligible']} role={r['recommended_role']} | {r['rag_staff_brief'][:90]}")

# End-to-end through the backend handlers (no HTTP client needed).
m.LIVE_STATE = m._build_state("salary_rush")
resp = m.kiosk_ask(m.KioskAskRequest(query="home loan of 30 lakh", guest_name="Suresh", segment="Retail"))
assert resp["token_assigned"] and resp["token_assigned"]["assigned_counter"]
rec = m.LIVE_STATE["recommendations"][0]
st = m.reassign_staff(m.StaffReassignRequest(staff_id=rec["staff_id"], new_role=rec["target_role"], new_counter=rec["target_counter"], rec_id=rec["rec_id"]))
assert all(r["rec_id"] != rec["rec_id"] for r in st["recommendations"]), "applied rec should disappear"
m.complete_token(m.TokenCompleteRequest(token_id=resp["token_assigned"]["token_id"]))
print(f"[e2e] kiosk -> reassign -> complete OK; recs now {[r['title'] for r in st['recommendations']]}")

print(f"\nRAG accuracy {len(CASES) - len(fails)}/{len(CASES)}" + (f"; failed: {fails}" if fails else ""))
sys.exit(1 if fails else 0)
