# Intelligent Branch Service Load and Customer Experience Optimizer

A 2-hour hackathon MVP for the **Banking Domain** that transforms passive branch queue monitoring into an **AI-driven predictive load-balancing, digital-deflection, and RAG-assisted triage platform**.

Instead of customers waiting blindly for routine tasks while high-value consultations stall, this system connects three live surfaces:
1. **Guest Self-Service RAG Kiosk (`/kiosk`)** — Deflects digital-eligible requests (balance check, mini-statement, passbook update, UPI/PIN reset) with step-by-step Mobile/ATM instructions + QR codes, and triages physical visits with upfront document verification and a concise `rag_staff_brief`.
2. **Role-Based Employee HUD (`/staff`)** — Dedicated live views for **Teller**, **CSO**, **Loan Officer**, **Relationship Manager (RM)**, and **Floor Greeter**, displaying incoming guest RAG briefs, digital deflection targets, and instant Manager reassignment alerts.
3. **Branch Manager Cockpit (`/manager`)** — Live counter heatmap, 4-hour ML footfall forecast, plain-English bottleneck root-cause alerts, 1-click **Approve & Reassign Staff** controls, and a Monthly Timeline Scenario Simulator.

---

## Repository Structure & Team Ownership

To allow 4 teammates to build in parallel with **zero merge conflicts**, every teammate owns an isolated directory:

| Teammate | Git Branch | Owned Directory | Responsibility |
| :--- | :--- | :--- | :--- |
| **Yuvaraj** | `feat/manager-ui` | `frontend/src/pages/manager/` | Manager Cockpit, KPI strip, Counter Heatmap, 4-Hr Forecast chart, 1-click AI Reassignment |
| **Revanth** | `feat/kiosk-staff-ui` | `frontend/src/pages/kiosk_staff/` | Guest Self-Service Kiosk (`/kiosk`) & Role-Based Employee HUD (`/staff`) |
| **Anand** | `feat/ml-rag` | `ai_engine/` | ML wait-time/load forecaster (`ai_engine/ml/`) & SOP RAG Assistant (`ai_engine/rag/`) |
| **Nikhilesh** | `feat/data-backend` | `data/` & `backend/` | Synthetic 5,000-row dataset, Indian Bank SOP knowledge base, FastAPI live state server |

> **Golden Rule:** Never modify files outside your assigned directory. Read `PROBLEM_AND_SOLUTION.md` and `CONTEXT.md` first—all JSON contracts are frozen in `CONTEXT.md`.

---

## Local Setup Instructions

### 1. Backend Setup (FastAPI + AI Engine)
From the repository root:

```bash
# Create and activate virtual environment (recommended)
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

# Install Python dependencies
pip install -r backend/requirements.txt

# Optional: configure API keys for live LLM RAG (works without keys via deterministic fallback)
cp .env.example .env

# Run the FastAPI server (from repo root)
uvicorn backend.main:app --reload --port 8000
```

API docs will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup (Vite + React + Tailwind CSS)
In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Switch cleanly between **Manager Cockpit (`/manager`)**, **Employee HUD (`/staff`)**, and **Guest Kiosk (`/kiosk`)** using the top navigation bar.

> **Note:** `frontend/src/api/client.js` automatically falls back to realistic stateful mock data if the backend is offline, so frontend work never blocks on backend startup.

---

## Git Branch Workflow (Zero-Conflict Hackathon Flow)

1. **Initial Push (Repo Lead):**
   ```bash
   git init
   git add .
   git commit -m "chore: scaffold monorepo, shared API contract, and starter workspaces"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Teammate Setup (Run Once):**
   ```bash
   git clone <your-github-repo-url>
   cd HusleFree
   ```
   Create and switch to your assigned branch:
   - Yuvaraj: `git checkout -b feat/manager-ui`
   - Revanth: `git checkout -b feat/kiosk-staff-ui`
   - Anand: `git checkout -b feat/ml-rag`
   - Nikhilesh: `git checkout -b feat/data-backend`

3. **Build & Push Independently:**
   - Open your assigned prompt in `prompts/` (`1_yuvaraj_manager.md`, `2_revanth_kiosk_staff.md`, `3_anand_ml_rag.md`, or `4_nikhilesh_data_backend.md`).
   - Edit **only** files inside your owned directory.
   - Commit and push your branch:
     ```bash
     git add <your-owned-folder>
     git commit -m "feat: implement <your-module>"
     git push -u origin <your-branch-name>
     ```

4. **Final Integration Merge (15 mins before Demo):**
   ```bash
   git checkout main
   git pull origin main
   git merge feat/data-backend feat/ml-rag feat/manager-ui feat/kiosk-staff-ui
   ```
   Because every teammate stays inside their isolated directory and obeys `CONTEXT.md`, merging all 4 branches produces **zero merge conflicts**.
