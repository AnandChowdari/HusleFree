# CONTEXT.md — Strict Single Source of Truth API Contract

All 4 teammates and all Antigravity agents **MUST** obey the exact endpoint paths, HTTP methods, and JSON field names defined in this document. **Do not rename, remove, or restructure any JSON key.**

Base URL (Local Dev): `http://localhost:8000`

---

## 1. `GET /state`

Returns the complete synchronized live snapshot of the bank branch for `/manager`, `/staff`, and `/kiosk`.

### Response Schema (`200 OK`)

```json
{
  "branch_info": {
    "branch_id": "BR-04",
    "branch_name": "Main Urban Branch",
    "current_time": "11:30 AM"
  },
  "timeline_phase": "Days 1-5: Salary & Pension Surge",
  "active_modifiers": [
    "Post-Holiday Spike"
  ],
  "kpis": {
    "avg_wait_mins": 14,
    "total_in_queue": 18,
    "digital_deflected_count": 27,
    "active_staff_count": 5,
    "sla_breach_count": 2
  },
  "counters": [
    {
      "id": "C-1",
      "name": "Counter 1",
      "role": "Teller",
      "staff_name": "Ravi Kumar",
      "staff_id": "EMP-01",
      "queue_count": 8,
      "avg_wait_mins": 19,
      "status": "Overloaded"
    }
  ],
  "staff_roster": [
    {
      "staff_id": "EMP-01",
      "name": "Ravi Kumar",
      "primary_role": "Teller",
      "current_role": "Teller",
      "assigned_counter": "C-1",
      "skills": ["Teller", "CSO"]
    }
  ],
  "tokens": [
    {
      "token_id": "T-101",
      "guest_name": "Suresh Reddy",
      "segment": "Retail",
      "intent": "Home Loan Inquiry",
      "is_digital_eligible": false,
      "assigned_counter": "C-3",
      "wait_mins": 12,
      "status": "Waiting",
      "rag_staff_brief": "Seeking ₹25L home loan; confirmed carrying PAN, Aadhaar & 6-mo salary slips."
    }
  ],
  "recommendations": [
    {
      "rec_id": "REC-1",
      "severity": "High",
      "title": "Reassign Priya (CSO) to Teller C-2",
      "reason": "Days 1-5 Salary Surge caused Teller queue to exceed 8 guests (19m wait) while CSO load is low.",
      "action_type": "REASSIGN",
      "staff_id": "EMP-02",
      "target_role": "Teller",
      "target_counter": "C-2"
    }
  ],
  "forecast_4hr": [
    {
      "time_slot": "12:00 PM",
      "predicted_footfall": 32,
      "baseline_capacity": 25
    }
  ]
}
```

### Enum & Field Rules for `/state`
- `counters[].status`: `"Normal"` | `"Busy"` | `"Overloaded"`
- `counters[].role` / `staff_roster[].primary_role` / `staff_roster[].current_role`: `"Teller"` | `"CSO"` | `"Loan Officer"` | `"RM"` | `"Floor Greeter"`
- `tokens[].segment`: `"Retail"` | `"Priority"` | `"Senior"`
- `tokens[].status`: `"Waiting"` | `"In Service"` | `"Completed"`
- `recommendations[].severity`: `"High"` | `"Medium"` | `"Low"`
- `recommendations[].action_type`: `"REASSIGN"` | `"DEFLECT"` | `"APPROVAL_BLOCK"`

---

## 2. `POST /kiosk/ask`

Processes a walk-in guest's natural-language request via the RAG SOP Assistant. Either deflects the guest to a digital channel (incrementing `kpis.digital_deflected_count`) or assigns a Smart Priority Token to the optimal counter (appending to `tokens` and updating `counters` / `kpis`).

### Request Body

```json
{
  "query": "I want to check my last 5 transactions and print a mini statement",
  "guest_name": "Ananya Sharma",
  "segment": "Retail"
}
```
- `segment`: `"Retail"` | `"Priority"` | `"Senior"`

### Response Schema (`200 OK`)

```json
{
  "reply_text": "You can get your mini-statement in 15 seconds without waiting in line via Mobile Banking or the Passbook/ATM Kiosk near the entrance.",
  "is_digital_eligible": true,
  "redirect_channel": "Mobile Banking App / Self-Service ATM",
  "redirect_steps": [
    "Open the Bank Mobile App or scan the QR code below.",
    "Tap Accounts -> Mini Statement -> Download PDF.",
    "Or tap 'Mini Statement' at the Self-Service ATM Kiosk to your left."
  ],
  "token_assigned": null
}
```

When `is_digital_eligible` is `false`, `token_assigned` contains the newly created token object (matching `tokens[]` in `GET /state`):

```json
{
  "reply_text": "I have issued Token T-109 for Counter 3 (Loan Desk). Please keep your PAN, Aadhaar, and 6-month salary slips ready.",
  "is_digital_eligible": false,
  "redirect_channel": "Counter 3 (Loan Officer)",
  "redirect_steps": [
    "Proceed to Counter 3 on the right wing.",
    "Keep original PAN, Aadhaar, and 6-month salary slips ready for verification.",
    "Estimated wait time: 11 minutes."
  ],
  "token_assigned": {
    "token_id": "T-109",
    "guest_name": "Suresh Reddy",
    "segment": "Retail",
    "intent": "Home Loan Inquiry",
    "is_digital_eligible": false,
    "assigned_counter": "C-3",
    "wait_mins": 11,
    "status": "Waiting",
    "rag_staff_brief": "Seeking home loan consultation; advised to present PAN, Aadhaar & 6-mo salary slips."
  }
}
```

---

## 3. `POST /staff/reassign`

Reassigns an employee to a new role and/or counter, updates `staff_roster` and `counters`, recalculates queue wait times & KPIs, refreshes ML recommendations, and removes the applied `rec_id` (if provided).

### Request Body

```json
{
  "staff_id": "EMP-02",
  "new_role": "Teller",
  "new_counter": "C-2",
  "rec_id": "REC-1"
}
```
- `rec_id` may be `null` when triggered manually from the Counter Heatmap dropdown.

### Response Schema (`200 OK`)
Returns the full updated `GET /state` JSON payload (so frontends can update immediately from the mutation response).

---

## 4. `POST /token/complete`

Marks an active token as `"Completed"`, decrements the assigned counter's `queue_count`, updates `avg_wait_mins`, and recalculates KPIs and recommendations.

### Request Body

```json
{
  "token_id": "T-101"
}
```

### Response Schema (`200 OK`)
Returns the full updated `GET /state` JSON payload.

---

## 5. `POST /simulate/{scenario}`

Switches the live branch state into one of the 6 demo scenarios so judges and managers can inspect monthly bottlenecks and AI responses instantly.

### Path Parameter `{scenario}`
Must support all 6 values:
- `normal` — Balanced mid-day steady state
- `salary_rush` — `Days 1-5: Salary & Pension Surge` + `Post-Holiday Spike`
- `emi_cycle` — `Days 6-10: EMI, Rent & Bill Cycle`
- `mid_month` — `Days 11-20: Mid-Month Advisory Wave` + `Lunch-Hour Stagger`
- `sme_cycle` — `Days 21-25: SME & Commercial Pre-Closing`
- `month_end` — `Days 26-31: Month-End Closing & Target Rush` + `Lunch-Hour Stagger`

### Response Schema (`200 OK`)
Returns the full updated `GET /state` JSON payload.
