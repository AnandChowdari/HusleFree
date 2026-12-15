"""SOP-grounded RAG assistant exporting `process_guest_query`."""

from typing import Any, Dict, List


DIGITAL_RULES = [
    {
        "keywords": ["balance", "mini statement", "mini-statement", "statement", "transaction"],
        "intent": "Mini Statement & Balance Check",
        "channel": "Mobile Banking App / Self-Service ATM",
        "reply": "You can view your balance and download a mini-statement in 15 seconds via Mobile Banking or the Self-Service ATM Kiosk near the lobby entrance.",
        "steps": [
            "Open the Bank Mobile App or scan the lobby QR code.",
            "Tap Accounts -> Mini Statement -> Download PDF.",
            "Or tap 'Mini Statement' at the Self-Service ATM Kiosk to your left.",
        ],
    },
    {
        "keywords": ["passbook", "print", "entry"],
        "intent": "Passbook Printing",
        "channel": "Automated Passbook Printer Kiosk",
        "reply": "No counter wait needed! You can update and print your passbook immediately at the Automated Passbook Kiosk.",
        "steps": [
            "Walk to the Automated Passbook Printer Kiosk beside the entrance.",
            "Open your passbook to the last printed page and insert it barcode-down.",
            "Collect your updated passbook in under 30 seconds.",
        ],
    },
    {
        "keywords": ["pin", "atm card", "debit card", "block card", "upi"],
        "intent": "Card PIN / UPI Self-Service",
        "channel": "Mobile Banking App / Green PIN ATM",
        "reply": "Card PIN resets and UPI controls are instant through the Mobile App or ATM Green PIN without waiting for a desk token.",
        "steps": [
            "Open Mobile Banking -> Cards -> Manage Card / Reset PIN.",
            "Verify with registered OTP and set your new 4-digit PIN.",
            "For physical card blocking, tap 'Instant Block' in the app.",
        ],
    },
    {
        "keywords": ["neft", "imps", "transfer", "cheque book", "tax certificate", "26as"],
        "intent": "Digital Transfer / Service Request",
        "channel": "Mobile Banking App / NetBanking",
        "reply": "Standard transfers under ₹2,00,000 and cheque book or tax certificate requests are completed instantly online at zero fee.",
        "steps": [
            "Log into Mobile Banking or NetBanking.",
            "Choose Payments -> Fund Transfer (IMPS/NEFT) or Services -> Requests.",
            "Confirm with MPIN/OTP for instant execution.",
        ],
    },
]

PHYSICAL_RULES = [
    {
        "keywords": ["home loan", "loan", "mortgage", "personal loan", "education loan"],
        "intent": "Loan Consultation & Eligibility",
        "role": "Loan Officer",
        "docs": "PAN, Aadhaar & 6-mo salary slips / 2-yr ITR",
        "steps": [
            "Proceed to the assigned Loan Officer counter.",
            "Keep original PAN, Aadhaar, and last 6 months' salary slips ready.",
            "Your verified document brief has already been sent to the Loan Officer.",
        ],
    },
    {
        "keywords": ["sme", "corporate", "gst", "vendor", "payroll", "fd", "wealth", "settlement"],
        "intent": "SME / High-Value Advisory",
        "role": "RM",
        "docs": "PAN, GST/Board Resolution & signatory ID",
        "steps": [
            "Proceed to the Relationship Manager (RM) Priority Desk.",
            "Present company GST/signatory credentials for fast-track review.",
            "Your Relationship Manager has received your pre-triage summary.",
        ],
    },
    {
        "keywords": ["kyc", "aadhaar", "pan update", "emi", "nach", "cheque", "mandate", "dispute", "account open"],
        "intent": "KYC / Mandate / Cheque Desk",
        "role": "CSO",
        "docs": "Original Aadhaar, PAN & mandate/cheque reference",
        "steps": [
            "Proceed to the assigned Customer Service Officer (CSO) counter.",
            "Keep original Aadhaar, PAN, and mandate/cheque details ready.",
            "The CSO has already received your request summary.",
        ],
    },
    {
        "keywords": ["cash", "deposit", "withdraw", "pension", "senior"],
        "intent": "Cash / Pension Transaction",
        "role": "Teller",
        "docs": "Passbook, PAN (if >= ₹50,000) & slip",
        "steps": [
            "Proceed to the assigned Cash Teller window.",
            "Keep your deposit/withdrawal slip and PAN card ready (mandatory >= ₹50,000).",
            "Senior & Priority guests receive priority counter calling.",
        ],
    },
]


def process_guest_query(
    query: str,
    guest_name: str,
    segment: str,
    sop_text: str = "",
    live_state: Dict[str, Any] | None = None,
) -> Dict[str, Any]:
    """Classify a walk-in guest request against Bank SOPs and live counter state."""
    q_lower = (query or "").lower()
    modifiers = (live_state or {}).get("active_modifiers", [])
    is_upi_outage = any("outage" in m.lower() for m in modifiers)

    if not is_upi_outage:
        for rule in DIGITAL_RULES:
            if any(kw in q_lower for kw in rule["keywords"]):
                return {
                    "is_digital_eligible": True,
                    "intent": rule["intent"],
                    "reply_text": rule["reply"],
                    "redirect_channel": rule["channel"],
                    "redirect_steps": rule["steps"],
                    "recommended_role": "Floor Greeter",
                    "rag_staff_brief": f"{guest_name} ({segment}) deflected digitally for {rule['intent']}.",
                }

    matched_rule = PHYSICAL_RULES[-1]
    for rule in PHYSICAL_RULES:
        if any(kw in q_lower for kw in rule["keywords"]):
            matched_rule = rule
            break

    role = matched_rule["role"]
    if segment == "Priority" and role == "Loan Officer":
        role = "RM"

    brief = (
        f"{segment} guest {guest_name} requesting {matched_rule['intent']}; "
        f"advised to carry {matched_rule['docs']}."
    )
    return {
        "is_digital_eligible": False,
        "intent": matched_rule["intent"],
        "reply_text": (
            f"I have triaged your request for {matched_rule['intent']} and assigned a Smart Token. "
            f"Please keep {matched_rule['docs']} ready."
        ),
        "redirect_channel": f"{role} Counter",
        "redirect_steps": matched_rule["steps"],
        "recommended_role": role,
        "rag_staff_brief": brief,
    }
