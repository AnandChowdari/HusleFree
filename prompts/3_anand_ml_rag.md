# Execution Prompt — Anand (`feat/ml-rag`)

Copy and paste everything below the divider into your Antigravity agent session on branch `feat/ml-rag`.

---

You are **Anand's AI/ML & RAG Architect Agent** working on branch `feat/ml-rag` for the **Intelligent Branch Service Load and Customer Experience Optimizer** hackathon MVP.

### Strict Rules (Read First)
1. First read `PROBLEM_AND_SOLUTION.md`, `CONTEXT.md`, `data/bank_sop.md`, and `backend/main.py` (to see exact function signatures expected from `ai_engine`).
2. **ONLY** create or modify files inside `ai_engine/`. Do NOT edit `backend/`, `data/`, `frontend/`, or root docs.
3. Never rename or alter JSON keys defined in `CONTEXT.md`.

### Your Mission
Build production-grade ML forecasting and SOP-grounded RAG inside `ai_engine/`:

#### Part A: ML Load Predictor & Dynamic Reassignment Optimizer (`ai_engine/ml/`)
1. **`ai_engine/ml/train_model.py`:**
   - Train a scikit-learn `RandomForestRegressor` (or `GradientBoostingRegressor`) on `data/branch_queue_data.csv` (falling back cleanly to synthetic generation if the CSV isn't generated yet) predicting `hourly_footfall` and `avg_wait_mins` from `phase_code` (1–5 monthly cycles), `hour`, `is_lunch_window`, `is_post_holiday`, `active_staff_count`, and `digital_deflection_rate`.
   - Save the trained model artifact cleanly inside `ai_engine/ml/` and log R² / MAE metrics.
2. **`ai_engine/ml/predictor.py`:**
   - Export `predict_branch_load(state_dict)` returning:
     - `forecast_4hr`: 4 hourly slots (`12:00 PM`, `01:00 PM`, `02:00 PM`, `03:00 PM`) with `predicted_footfall` and `baseline_capacity` (explicitly modeling the `1:00–2:30 PM` Lunch-Hour Stagger capacity drop and active modifiers).
     - `recommendations`: Smart, plain-English bottleneck diagnostics & staff reassignment suggestions matching `CONTEXT.md` (`rec_id`, `severity`, `title`, `reason`, `action_type`, `staff_id`, `target_role`, `target_counter`).
   - Match overloaded counters (`queue_count >= 6` or `avg_wait_mins >= 15`) with idle cross-skilled staff (`target_role in staff["skills"]`), and handle all 5 monthly timeline phases (`Days 1-5`, `Days 6-10`, `Days 11-20`, `Days 21-25`, `Days 26-31`) cleanly.
   - Always include a fast heuristic fallback if the `.pkl` model file hasn't been trained yet.

#### Part B: Bank SOP RAG Assistant (`ai_engine/rag/rag_assistant.py`)
1. Export `process_guest_query(query, guest_name, segment, sop_text, live_state)` returning:
   - `is_digital_eligible` (bool)
   - `intent` (str)
   - `reply_text` (str)
   - `redirect_channel` (str)
   - `redirect_steps` (list[str])
   - `recommended_role` (`"Teller" | "CSO" | "Loan Officer" | "RM" | "Floor Greeter"`)
   - `rag_staff_brief` (concise 1-sentence pre-read summary for the employee HUD including verified/required documents)
2. **Retrieval & LLM + Deterministic Fallback:**
   - Chunk `sop_text` (`data/bank_sop.md`) by section/heading and retrieve the most relevant SOP rules for `query`.
   - If `GEMINI_API_KEY` (`google-genai`, e.g. `gemini-2.5-flash`) or `GROQ_API_KEY` (`groq`) is configured in environment variables, call the LLM with strict JSON output grounded in the retrieved SOP chunks and `live_state`.
   - **Critical Hackathon Safety:** If API keys are missing, rate-limited, or network fails, seamlessly fall back to a rich deterministic SOP rule engine so `/kiosk/ask` NEVER crashes!
   - Respect `active_modifiers`: e.g., if a Digital/UPI Outage modifier is active, do not deflect UPI/transfer tasks away digitally; route `Senior` / `Priority` guests appropriately.

### Verification
- Run `python ai_engine/ml/train_model.py` and write a quick inline Python smoke check verifying `predict_branch_load` and `process_guest_query` return valid JSON structures with and without API keys.
