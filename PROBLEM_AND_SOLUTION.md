# Problem Statement & Proposed 3-Layer AI Architecture

## 1. Problem Statement

Retail and commercial bank branches face chronic operational imbalances across locations, days of the month, and hours of the day:

1. **Queue Congestion from Routine Digital-Eligible Tasks:**
   Walk-in customers frequently queue at physical Teller and Customer Service Officer (CSO) counters for simple tasks—balance inquiries, passbook printing, mini-statements, cheque book requests, or basic fund transfers—that can be resolved in under 60 seconds via Mobile Banking, WhatsApp Banking, UPI, or Self-Service Passbook/ATM kiosks.
2. **Delayed High-Value & Complex Advisory:**
   Because routine footfall clogs physical counters, high-value and complex requests (home loans, SME/corporate settlements, wealth/FD advisory, KYC remediation) suffer long wait times, SLA breaches, and poor customer experience.
3. **Passive, Reactive Dashboards:**
   Existing branch dashboards only report *historical* wait times after SLAs have already been breached. They do not predict upcoming 4-hour surges, diagnose monthly calendar bottlenecks, or recommend actionable staff reassignments, customer redirection, or workflow prioritization.
4. **Incomplete Document Arrivals ("Wasted Counter Turns"):**
   Customers often wait 15–25 minutes in line only to discover at the desk that they are missing PAN copies, salary slips, or GST certificates—wasting counter capacity and forcing repeat visits.

---

## 2. Monthly Timeline Conditional Bottlenecks & Multipliers

Banking footfall is strongly governed by predictable **monthly calendar cycles** combined with **intra-day and external shock multipliers**.

| Phase | Calendar Window | Primary Bottleneck Desks | Root Cause | Recommended AI Action |
| :--- | :--- | :--- | :--- | :--- |
| **1. Salary & Pension Surge** | **Days 1–5** | Cash Tellers & Passbook Kiosks | Salary payouts, bulk cash withdrawals, and slower senior-citizen pension verifications. | Reassign CSOs to overflow Teller windows; Floor Greeter diverts mobile-savvy users to ATM/App. |
| **2. EMI, Rent & Bill Cycle** | **Days 6–10** | CSO Desk | Failed NACH/auto-debit disputes, ECS mandate updates, and cheque clearing queues. | Shift idle Cash Tellers to handle cheque deposits and standard mandate forms. |
| **3. Mid-Month Advisory Wave** | **Days 11–20** | Loan & Relationship Desks | Routine cash drops, while Home/Personal Loan & Wealth consultations run 30–45 mins each. | Tellers/CSOs pre-screen loan documents; Relationship Managers (RMs) absorb overflow high-value loan inquiries. |
| **4. SME & Commercial Pre-Closing** | **Days 21–25** | Corporate Desk & Branch Manager | Vendor settlements, GST payments, and payroll bulk transfers requiring dual-authorization approvals. | Alert Manager for a dedicated 2-hour instant approval block; route SMEs to RMs. |
| **5. Month-End Closing & Target Rush** | **Days 26–31** | All Desks (Systemic Overload) | Commercial deposits, FD renewals, TDS/compliance, and month-end loan sanction deadlines. | Freeze non-urgent back-office tasks; enforce strict digital deflection and cross-staffing across all counters. |

### Conditional Shock Multipliers
- **Post-Holiday / Monday Spike (`+40% to +60% footfall`):** Clearing backlog and weekend walk-ins compound the active monthly cycle.
- **Lunch-Hour Stagger (`1:00 PM – 2:30 PM`, `-30% to -50% staff capacity`):** Staggered staff breaks cut active counter throughput sharply while working-professional walk-ins peak.
- **Digital / UPI Outage Walk-in Spike:** Temporary payment rail or mobile app downtime converts digital users into sudden branch walk-ins.
- **Unplanned Staff Leave Cascade:** Absence of a single cross-skilled Teller or Loan Officer creates immediate downstream queue spillovers.

---

## 3. Proposed 3-Layer AI Solution

Our solution connects customer self-service, predictive ML operations, and synchronized staff execution in real time:

### Layer 1: Guest-Facing RAG Self-Service Kiosk (`/kiosk`)
Walk-in guests describe their need in natural language (e.g., *"I need a mini statement for last month"* or *"I want to apply for a ₹25L home loan"*). A Retrieval-Augmented Generation (RAG) assistant indexed on **Bank SOPs & Checklists** (`data/bank_sop.md`) immediately evaluates:
1. **Digital Deflection (`is_digital_eligible: true`):**
   - Explains how to complete the task instantly via Mobile App, WhatsApp Banking, UPI, or Self-Service ATM/Passbook Kiosk.
   - Displays clear step-by-step instructions and a scannable QR code—eliminating unnecessary physical queue entry.
2. **Smart Physical Triage & Pre-Check (`is_digital_eligible: false`):**
   - Verifies required documents upfront against the SOP checklist (preventing wasted counter turns).
   - Routes the guest to the optimal counter based on **Segment** (`Priority`, `Senior`, `Retail`), **Role Skill**, and **Live Queue Load**.
   - Issues a **Smart Priority Token** with plain-English counter directions and pushes a concise `rag_staff_brief` directly to the assigned employee's HUD before the guest reaches the desk.

### Layer 2: Background ML Load & Bottleneck Engine (`ai_engine/ml/`)
Continuously ingests live queue velocity, active staff rosters, and temporal/calendar features (`timeline_phase`, `is_lunch_window`, `is_post_holiday`, `active_staff_ratio`) to:
1. **Predict 4-Hour Footfall vs. Baseline Capacity:** Surfaces upcoming surges before SLAs breach.
2. **Diagnose Bottlenecks in Plain English:** Explains *why* a counter is overloading (e.g., *"Days 1–5 Salary Surge + Post-Holiday Spike pushed Teller C-1 to 19m wait while CSO load is low"*).
3. **Generate Cross-Skilled Reassignment Recommendations:** Matches idle staff with secondary skills (`skills: ["Teller", "CSO"]`) to overloaded counters for 1-click Manager approval.

### Layer 3: Synchronized Role-Based Dashboards (`/manager` & `/staff`)
- **Branch Manager Cockpit (`/manager`):**
  - Scenario Simulator bar to test all 5 monthly cycles (`normal`, `salary_rush`, `emi_cycle`, `mid_month`, `sme_cycle`, `month_end`).
  - Live KPI strip (Avg Wait, Queue Depth, Digital Deflections, Active Staff, SLA Breaches).
  - Color-coded Counter Heatmap (`Normal`, `Busy`, `Overloaded`) with manual staff role/counter reassignment controls.
  - AI Bottleneck Alert Cards with **1-Click Approve & Reassign Staff** that immediately updates the live state, recalculates wait times, and notifies the employee.
  - 4-Hour Predicted Footfall vs. Capacity chart.
- **Role-Based Employee HUD (`/staff`):**
  - Tailored live workspace for **Teller**, **CSO**, **Loan Officer**, **RM**, and **Floor Greeter**.
  - Prominent live **Manager Reassignment Alert Banner** whenever a staff member is shifted to another counter/role.
  - Incoming guest queue with `rag_staff_brief` pre-read cards (intent, segment badge, verified documents) and a 1-click **Complete Service** button.
  - Floor Greeter mode showing digital deflection scripts and high-load counter alerts to proactively guide walk-ins to the Kiosk/ATM.

---

## 4. Architect Value-Add Enhancements (Built into the MVP)
1. **Upfront Document-Readiness Triage:** Prevents "missed document" repeat queues by surfacing checklist confirmations inside `rag_staff_brief`.
2. **Senior & Priority Fast-Track Routing:** Automatically applies SLA thresholds and priority routing for `Senior` and `Priority` guests across all monthly cycles.
3. **Zero-Downtime Hybrid AI Fallback:** Both the ML forecaster and the RAG assistant run deterministic domain-calibrated fallbacks if LLM keys or model files are unavailable—guaranteeing a bulletproof live hackathon demo.
