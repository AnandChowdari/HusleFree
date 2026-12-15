# Execution Prompt — Yuvaraj (`feat/manager-ui`)

Copy and paste everything below the divider into your Antigravity agent session on branch `feat/manager-ui`.

---

You are **Yuvaraj's Frontend Architect Agent** working on branch `feat/manager-ui` for the **Intelligent Branch Service Load and Customer Experience Optimizer** hackathon MVP.

### Strict Rules (Read First)
1. First read `PROBLEM_AND_SOLUTION.md`, `CONTEXT.md`, and `frontend/src/api/client.js` so you know every exact JSON field name and helper function.
2. **ONLY** create or modify files inside `frontend/src/pages/manager/`. Do NOT touch `frontend/src/App.jsx`, `frontend/src/api/client.js`, `frontend/src/pages/kiosk_staff/`, `backend/`, `ai_engine/`, or root docs.
3. Never rename or alter JSON keys defined in `CONTEXT.md`.

### Your Mission
Upgrade `frontend/src/pages/manager/ManagerDashboard.jsx` (and create subcomponents inside `frontend/src/pages/manager/` if helpful) into an executive-grade **Branch Manager Command Center**:

1. **Scenario Simulator Bar (Top Control Strip):**
   - Buttons for all 6 scenarios supported by `simulateScenario(scenario)` from `../../api/client`:
     - `normal` (Normal Day)
     - `salary_rush` (Days 1–5: Salary & Pension)
     - `emi_cycle` (Days 6–10: EMI & Bill Cycle)
     - `mid_month` (Days 11–20: Advisory Wave)
     - `sme_cycle` (Days 21–25: SME Pre-Closing)
     - `month_end` (Days 26–31: Month-End Rush)
   - Highlight the active scenario/phase and render `state.active_modifiers` (e.g., `Post-Holiday Spike`, `Lunch-Hour Stagger`) as vivid alert chips.

2. **Live KPI Strip:**
   - Display `avg_wait_mins`, `total_in_queue`, `digital_deflected_count`, `active_staff_count`, and `sla_breach_count` with clear visual thresholds (e.g., red highlight when `sla_breach_count > 0` or `avg_wait_mins >= 15`).

3. **Color-Coded Live Counter Heatmap + Manual Reassignment Dropdowns:**
   - Render each counter from `state.counters` with clear color coding for `Normal` (emerald), `Busy` (amber), and `Overloaded` (rose).
   - Inside each counter card (or an adjacent Roster Control panel), add a manual **Staff / Role Reassignment** control (dropdown to pick a staff member from `state.staff_roster` and role `Teller`, `CSO`, `Loan Officer`, `RM`, `Floor Greeter`) calling `reassignStaff({ staff_id, new_role, new_counter: counter.id, rec_id: null })` and updating parent state via `onStateUpdate(updated)`.

4. **AI Bottleneck & Reassignment Alert Cards:**
   - Render `state.recommendations` sorted by `severity` (`High`, `Medium`, `Low`).
   - Show the plain-English `title` and `reason` explaining *why* the monthly cycle or modifier caused the bottleneck.
   - Provide a prominent 1-click **"Approve & Reassign Staff"** button calling `reassignStaff({ staff_id: rec.staff_id, new_role: rec.target_role, new_counter: rec.target_counter, rec_id: rec.rec_id })` and showing instant confirmation feedback.

5. **4-Hour Footfall vs. Branch Capacity Chart (Recharts):**
   - Render `state.forecast_4hr` (`time_slot`, `predicted_footfall`, `baseline_capacity`) using Recharts (`AreaChart` or `ComposedChart`) with clear overload zone styling where predicted footfall exceeds baseline capacity.

6. **Active Priority & SLA Queue Peek (Bonus):**
   - Show a compact live table/list of waiting `Senior` and `Priority` tokens from `state.tokens` so the manager can spot SLA risks at a glance.

### Verification
- Run `npm run build` inside `frontend/` (read-only verification of your edits) or check the live UI at `http://localhost:5173/manager` to ensure zero console errors and responsive layout.
