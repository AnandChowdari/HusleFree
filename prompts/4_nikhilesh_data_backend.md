# Execution Prompt — Nikhilesh (`feat/data-backend`)

Copy and paste everything below the divider into your Antigravity agent session on branch `feat/data-backend`.

---

You are **Nikhilesh's Data & Backend Architect Agent** working on branch `feat/data-backend` for the **Intelligent Branch Service Load and Customer Experience Optimizer** hackathon MVP.

### Strict Rules (Read First)
1. First read `PROBLEM_AND_SOLUTION.md` and `CONTEXT.md`.
2. **ONLY** create or modify files inside `data/` and `backend/`. Do NOT touch `ai_engine/`, `frontend/`, or root docs.
3. **Never change any endpoint path, HTTP method, or JSON field name in `CONTEXT.md`.**

### Your Mission
Build rich synthetic banking data, comprehensive Indian Bank SOPs, and harden the FastAPI server:

#### Part A: Comprehensive Knowledge Base & Dataset (`data/`)
1. **`data/bank_sop.md`:**
   - Expand into a thorough, realistic Indian banking SOP document covering:
     - **Digital-Eligible Tasks (Deflect to App / WhatsApp Banking / ATM / Passbook Kiosk):** Balance inquiry, mini-statement, passbook update, debit card Green PIN / hotlisting, IMPS/NEFT/UPI under ₹2L, TDS/Interest Certificate/Form 26AS, cheque book request.
     - **Physical Counter Checklists:** Exact document checklists for Cash > ₹50,000 (PAN mandatory), Senior Citizen Pension / Jeevan Pramaan, KYC/Aadhaar remediation, Failed EMI / NACH Auto-Debit disputes, Home/Personal/Education Loans (PAN, Aadhaar, 6-mo payslips / 2-yr ITR), and SME/Corporate RTGS & GST settlements (Board Resolution, Dual-Authorization rules).
     - **Priority & SLA Rules:** Senior (`Senior`) and Priority (`Priority`) fast-track rules and monthly phase cross-staffing protocols across all 5 calendar cycles.
2. **`data/generate_dataset.py` -> `data/branch_queue_data.csv`:**
   - Generate a realistic **5,000-row** synthetic dataset (`data/branch_queue_data.csv`) modeling all 5 monthly cycles (`Days 1-5`, `Days 6-10`, `Days 11-20`, `Days 21-25`, `Days 26-31`), hourly banking windows (`9 AM – 5 PM`), `is_lunch_window` (1:00–2:30 PM capacity drop), `is_post_holiday` (+40–60% footfall spike), `digital_deflection_rate`, counter role queues, and `avg_wait_mins`.
   - Run the script so `data/branch_queue_data.csv` exists on disk.

#### Part B: Hardened FastAPI Backend (`backend/main.py`)
1. Verify all 5 endpoints in `CONTEXT.md`:
   - `GET /state`
   - `POST /kiosk/ask`
   - `POST /staff/reassign`
   - `POST /token/complete`
   - `POST /simulate/{scenario}` (`normal`, `salary_rush`, `emi_cycle`, `mid_month`, `sme_cycle`, `month_end`)
2. Ensure safe `try/except` integration with Anand's `ai_engine.ml.predictor.predict_branch_load` and `ai_engine.rag.rag_assistant.process_guest_query` (loading `data/bank_sop.md` cleanly and passing `live_state`).
3. Ensure priority queue sorting (`Senior` and `Priority` tokens placed ahead or weighted properly), accurate counter status transitions (`Normal` / `Busy` / `Overloaded`), and clean recalculation of `kpis`, `forecast_4hr`, and `recommendations` after every mutation (`/kiosk/ask`, `/staff/reassign`, `/token/complete`, `/simulate/{scenario}`).

### Verification
- Run `python data/generate_dataset.py` to generate `data/branch_queue_data.csv`.
- Start `uvicorn backend.main:app --port 8000` (or use FastAPI `TestClient`) and test all 5 endpoints against `CONTEXT.md` schemas.
