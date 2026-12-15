"""Deterministic SOP rule engine: intent detection, amounts, documents, Hinglish.

Used (a) on its own when no LLM key is set or the LLM fails, and (b) as the
guardrail layer that LLM answers are checked against.
Mirrors data/bank_sop.md sections 1-3.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple

# --------------------------------------------------------------------------- Hinglish

# Common Hinglish phrasings -> canonical English the rules understand.
HINGLISH_MAP: List[Tuple[str, str]] = [
    (r"paise?\s*nikal\w*|nikalna|nikalwana|cash\s*nikal\w*", " withdraw cash "),
    (r"paise?\s*jama\w*|jama\s*kar\w*|jama\s*karwana", " deposit cash "),
    (r"naya\s*khata|khata\s*khol\w*|account\s*khol\w*|naya\s*account", " account opening "),
    (r"passbook\s*(chhap\w*|print\w*|entry|update)\w*", " passbook print "),
    (r"kitna\s*balance|balance\s*kitna|balance\s*check\s*kar\w*|paisa\s*kitna", " balance inquiry "),
    (r"paise?\s*bhej\w*|paise?\s*transfer|bhejna\s*hai", " fund transfer "),
    (r"ghar\s*(ke\s*liye\s*)?loan|home\s*loan\s*chahiye", " home loan "),
    (r"loan\s*chahiye|karza|karz\b", " loan "),
    (r"pension\s*(lena|leni|chahiye|nahi\s*aayi)", " pension "),
    (r"kist|emi\s*(kat|cut)\w*\s*(gayi|gaya|nahi)?", " emi failed "),
    (r"cheque\s*book\s*chahiye", " cheque book request "),
    (r"pin\s*bhool\w*|pin\s*yaad\s*nahi", " pin reset "),
    (r"card\s*kho\s*gaya|card\s*gum|card\s*chori", " card block lost card "),
    (r"mobile\s*number\s*(badal\w*|change)", " mobile number update "),
]
_HINGLISH_HINT = re.compile(r"\b(hai|chahiye|karna|kaise|mujhe|mera|meri|nahi|kitna|paisa|paise|kya|hoon|liye|bhai)\b")


def normalise_query(query: str) -> Tuple[str, bool]:
    """Return (normalised lowercase text, is_hinglish)."""
    text = f" {(query or '').lower()} "
    is_hinglish = bool(_HINGLISH_HINT.search(text))
    for pattern, repl in HINGLISH_MAP:
        if re.search(pattern, text):
            is_hinglish = True
            text = re.sub(pattern, repl, text)
    text = text.replace("₹", " rs ")
    return re.sub(r"\s+", " ", text).strip(), is_hinglish


# --------------------------------------------------------------------------- amounts

_AMOUNT_RE = re.compile(
    r"(?:rs\.?|inr|₹)?\s*(\d+(?:[.,]\d+)*)\s*(crore|cr|lakhs?|lacs?|l\b|k\b|thousand)?",
    re.IGNORECASE,
)


def parse_amount(text: str) -> Optional[int]:
    """Largest rupee amount in text: '25L' -> 2500000, '50k' -> 50000, '2 lakh' -> 200000."""
    best = None
    for m in _AMOUNT_RE.finditer(text or ""):
        num_txt, unit = m.group(1), (m.group(2) or "").lower()
        try:
            num = float(num_txt.replace(",", ""))
        except ValueError:
            continue
        if unit in ("crore", "cr"):
            num *= 1e7
        elif unit.startswith("lakh") or unit.startswith("lac") or unit == "l":
            num *= 1e5
        elif unit in ("k", "thousand"):
            num *= 1e3
        elif num < 100:  # bare small numbers are counts ("last 5 transactions"), not money
            continue
        if 6 <= len(num_txt.replace(",", "").split(".")[0]) <= 8 and not unit and num_txt.count(",") == 0:
            pass  # plain 6-8 digit number, plausible rupee amount
        if num_txt.isdigit() and len(num_txt) >= 9 and not unit:
            continue  # looks like an account / phone number
        best = max(best or 0, int(num))
    return best


def format_inr(amount: Optional[int]) -> str:
    if not amount:
        return ""
    if amount >= 1e7:
        return f"₹{amount / 1e7:g} Cr"
    if amount >= 1e5:
        return f"₹{amount / 1e5:g}L"
    return f"₹{amount:,}"


# --------------------------------------------------------------------------- documents


@dataclass
class Doc:
    name: str
    aliases: List[str]


DOCS = {
    "pan": Doc("PAN", ["pan card", "pan"]),
    "aadhaar": Doc("Aadhaar", ["aadhaar", "aadhar", "adhar", "uid"]),
    "photo": Doc("1 passport photo", ["photo", "photograph"]),
    "passbook": Doc("passbook/account no.", ["passbook", "account number", "account no"]),
    "slip": Doc("deposit/withdrawal slip", ["slip", "challan"]),
    "life_cert": Doc("Life Certificate / PPO no.", ["life certificate", "jeevan pramaan", "jeevan praman", "ppo"]),
    "salary_slips": Doc("6-mo salary slips (or 2-yr ITR)", ["salary slip", "payslip", "pay slip", "itr", "income tax return"]),
    "bank_statement": Doc("6-mo bank statement", ["bank statement", "statement"]),
    "loan_id": Doc("Loan/EMI account ID", ["loan account", "emi account", "loan id", "account id"]),
    "sms_or_cheque": Doc("SMS failure alert / cancelled cheque", ["sms", "cancelled cheque", "cheque leaf"]),
    "mandate_ref": Doc("mandate reference no.", ["mandate reference", "umrn", "mandate number"]),
    "gst": Doc("GST certificate / Board Resolution", ["gst", "board resolution"]),
    "signatory": Doc("dual-authorization signatory ID", ["signatory", "authorised signatory", "authorized signatory"]),
}
_NEGATION = re.compile(r"(don'?t|do not|forgot|without|no |missing|nahi|not (?:have|brought|carrying))")
_POSSESSION = re.compile(r"(have|having|got|carrying|brought|with me|hai|ready|along)")


def document_status(text: str, required: List[str]) -> Tuple[List[str], List[str], List[str]]:
    """Split required docs into (confirmed, missing, to_verify) based on the guest's words."""
    confirmed, missing, to_verify = [], [], []
    for key in required:
        doc = DOCS[key]
        hit = None
        for alias in doc.aliases:
            m = re.search(rf"\b{re.escape(alias)}\b", text)
            if m:
                hit = m
                break
        if hit is None:
            to_verify.append(doc.name)
            continue
        window = text[max(0, hit.start() - 40): hit.end() + 15]
        if _NEGATION.search(window):
            missing.append(doc.name)
        elif _POSSESSION.search(text):
            confirmed.append(doc.name)
        else:
            to_verify.append(doc.name)
    return confirmed, missing, to_verify


# --------------------------------------------------------------------------- intents


@dataclass
class Intent:
    key: str
    label: str
    keywords: List[str]
    digital: bool
    role: str
    docs: List[str] = field(default_factory=list)
    channel: str = ""
    steps: List[str] = field(default_factory=list)
    reply: str = ""
    # Channel still works during a Digital/UPI outage (ATM / passbook kiosk hardware).
    outage_safe: bool = False
    outage_channel: str = ""
    outage_steps: List[str] = field(default_factory=list)
    boost: float = 0.0


INTENTS: List[Intent] = [
    Intent(
        "balance", "Mini Statement & Balance Check",
        ["balance", "mini statement", "mini-statement", "last transactions", "last 5 transactions",
         "recent transactions", "transaction history", "balance inquiry", "account statement"],
        True, "Teller",
        channel="Mobile Banking App / Self-Service ATM",
        reply="You can check your balance and get a mini-statement in about 15 seconds, without joining a queue.",
        steps=[
            "Open the Bank Mobile App or scan the QR code below.",
            "Tap Accounts -> Mini Statement -> Download PDF.",
            "Or tap 'Mini Statement' at the Self-Service ATM Kiosk in the lobby.",
        ],
        outage_safe=True, outage_channel="Self-Service ATM Kiosk",
        outage_steps=[
            "The Mobile App is temporarily down, but the ATM Kiosk works.",
            "Insert your debit card at the Self-Service ATM Kiosk in the lobby.",
            "Choose 'Mini Statement' or 'Balance Inquiry'.",
        ],
    ),
    Intent(
        "passbook", "Passbook Printing / Update",
        ["passbook print", "passbook update", "passbook entry", "update passbook", "print passbook", "passbook"],
        True, "Teller",
        channel="Automated Passbook Printer Kiosk",
        reply="No counter wait needed: the Automated Passbook Kiosk updates and prints your passbook in under 30 seconds.",
        steps=[
            "Walk to the Automated Passbook Printer Kiosk beside the entrance.",
            "Open the passbook to the last printed page and insert it barcode side down.",
            "Collect your updated passbook in under 30 seconds.",
        ],
        outage_safe=True, outage_channel="Automated Passbook Printer Kiosk",
        outage_steps=[
            "Walk to the Automated Passbook Printer Kiosk beside the entrance.",
            "Insert your passbook at the last printed page, barcode side down.",
            "Collect it in under 30 seconds.",
        ],
    ),
    Intent(
        "card", "Debit Card PIN Reset / Card Block",
        ["pin reset", "green pin", "atm pin", "debit card pin", "reset pin", "forgot pin", "card block",
         "block card", "lost card", "hotlist", "card stolen", "pin"],
        True, "CSO",
        channel="Mobile Banking App / Green PIN ATM",
        reply="PIN resets and card blocking are instant in the Mobile App or at the ATM (Green PIN), with no token needed.",
        steps=[
            "Open Mobile Banking -> Cards -> Manage PIN (or 'Instant Block' for a lost card).",
            "Verify with the OTP sent to your registered mobile number.",
            "Or use 'Green PIN' at the ATM Kiosk with your card and registered mobile.",
        ],
        outage_safe=True, outage_channel="Green PIN ATM Kiosk",
        outage_steps=[
            "The App is temporarily down; use the ATM Kiosk instead.",
            "Choose 'Green PIN' and verify with the OTP on your registered mobile.",
            "For a lost card, call the 24x7 helpline printed on the kiosk to block it.",
        ],
    ),
    Intent(
        "transfer", "Fund Transfer (NEFT/IMPS/UPI)",
        ["fund transfer", "neft", "imps", "upi", "send money", "transfer money", "transfer", "rtgs"],
        True, "Teller", docs=["passbook", "slip"],
        channel="Mobile Banking App / UPI",
        reply="Transfers under ₹2,00,000 are instant and free on Mobile Banking or UPI, so there's no need to queue.",
        steps=[
            "Open Mobile Banking -> Payments -> Fund Transfer (IMPS/NEFT), or use any UPI app.",
            "Add or select the beneficiary and enter the amount.",
            "Confirm with MPIN/OTP. The transfer is instant and has zero branch fee.",
        ],
        boost=0.5,
    ),
    Intent(
        "certificate", "Cheque Book / Tax & Interest Certificate",
        ["cheque book", "checkbook", "check book", "26as", "form 26as", "tds certificate", "interest certificate",
         "tax certificate", "address view"],
        True, "CSO",
        channel="Mobile Banking App (Services)",
        reply="Cheque books and tax/interest certificates can be requested or downloaded instantly in the Mobile App.",
        steps=[
            "Open Mobile Banking -> Services -> Statements & Certificates (or Cheque Book Request).",
            "Choose the certificate or number of cheque leaves.",
            "Download the PDF instantly; cheque books are couriered to your registered address.",
        ],
        boost=0.5,
    ),
    Intent(
        "pension", "Pension Verification / Senior Citizen Cash",
        ["pension", "jeevan pramaan", "jeevan praman", "life certificate", "ppo", "pensioner"],
        False, "Teller", docs=["aadhaar", "life_cert"], boost=1.0,
    ),
    Intent(
        "cash", "Cash Deposit / Withdrawal",
        ["withdraw cash", "deposit cash", "cash deposit", "cash withdrawal", "withdraw", "withdrawal", "deposit",
         "cash", "salary cash"],
        False, "Teller", docs=["pan", "passbook", "slip"],
    ),
    Intent(
        "kyc", "KYC / Account Opening / Mobile Update",
        ["kyc", "re-kyc", "rekyc", "aadhaar update", "aadhaar link", "pan link", "mobile number update",
         "change mobile", "address change", "update address", "account opening", "open account",
         "new account", "open a savings", "savings account"],
        False, "CSO", docs=["aadhaar", "pan", "photo"], boost=0.5,
    ),
    Intent(
        "emi", "Failed EMI / NACH Dispute / Cheque Clearing",
        ["emi failed", "failed emi", "emi bounce", "emi", "nach", "auto debit", "auto-debit", "ecs", "mandate",
         "cheque bounce", "cheque clearing", "cheque deposit", "dispute", "wrong debit"],
        False, "CSO", docs=["loan_id", "sms_or_cheque", "mandate_ref"], boost=1.5,
    ),
    Intent(
        "loan", "Loan Inquiry (Home/Personal/Education)",
        ["home loan", "personal loan", "education loan", "car loan", "vehicle loan", "gold loan", "mortgage",
         "loan eligibility", "loan"],
        False, "Loan Officer", docs=["pan", "aadhaar", "salary_slips", "bank_statement"],
    ),
    Intent(
        "wealth_sme", "FD / Wealth Advisory / SME Settlement",
        ["fixed deposit", "fd renewal", "fd", "wealth", "investment", "mutual fund", "portfolio", "sme",
         "corporate", "gst", "vendor payment", "vendor", "payroll", "bulk transfer", "board resolution",
         "current account", "settlement"],
        False, "RM", docs=["pan", "gst", "signatory"],
    ),
]
INTENT_BY_KEY = {i.key: i for i in INTENTS}
GENERAL = Intent("general", "General Branch Inquiry", [], False, "CSO", docs=["aadhaar", "pan"])


def score_intents(text: str) -> List[Tuple[Intent, float]]:
    scored = []
    for intent in INTENTS:
        score = 0.0
        for kw in intent.keywords:
            if re.search(rf"(?<![a-z]){re.escape(kw)}(?![a-z])", text):
                score += 1.0 + 0.6 * kw.count(" ")  # multi-word phrases are stronger evidence
        if score:
            scored.append((intent, score + intent.boost))
    scored.sort(key=lambda x: x[1], reverse=True)
    return scored


def detect_intent(text: str, fallback_text: str = "") -> Tuple[Intent, float]:
    scored = score_intents(text)
    if scored:
        return scored[0]
    if fallback_text:  # e.g. the best retrieved SOP chunk
        scored = score_intents(fallback_text.lower())
        if scored:
            return scored[0][0], 0.5
    return GENERAL, 0.0
