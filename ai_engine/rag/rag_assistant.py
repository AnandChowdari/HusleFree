"""SOP-grounded kiosk assistant.

Public API (called by backend/main.py):
    process_guest_query(query, guest_name, segment, sop_text, live_state) -> dict with
    is_digital_eligible, intent, reply_text, redirect_channel, redirect_steps,
    recommended_role, rag_staff_brief  (+ extra: engine, sop_sources)

Pipeline: normalise (Hinglish) -> BM25 retrieve SOP chunks -> deterministic rule draft
-> optional LLM (Gemini, then Groq) grounded in chunks + live state -> guardrails.
Never raises: any LLM/network problem silently falls back to the rule draft.
"""

from __future__ import annotations

import json
import logging
import re
import time
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional

from ..config import env, env_flag
from .rules import GENERAL, INTENT_BY_KEY, Intent, detect_intent, document_status, format_inr, normalise_query, parse_amount
from .sop_retriever import get_index

ROLES = ["Teller", "CSO", "Loan Officer", "RM", "Floor Greeter"]
SLA_MINS = {"Senior": 10, "Priority": 10, "Retail": 15}
DIGITAL_TRANSFER_LIMIT = 200_000
PAN_CASH_LIMIT = 50_000
LLM_TIMEOUT_S = float(env("LLM_TIMEOUT_S", "8") or 8)

LOG = logging.getLogger("uvicorn.error")  # shows in the uvicorn console
_LAST_ERROR: Dict[str, str] = {}
_COOLDOWN: Dict[str, float] = {}           # provider -> retry-after epoch (circuit breaker)
_CACHE: Dict[str, tuple] = {}              # key -> (expires, llm_json)
_CACHE_TTL_S = 120


# --------------------------------------------------------------------------- live state helpers


def _modifier_flags(live_state: Dict[str, Any]) -> Dict[str, bool]:
    text = " | ".join(str(m).lower() for m in (live_state or {}).get("active_modifiers") or [])
    return {"outage": "outage" in text or "upi" in text or "downtime" in text}


def _pick_counter(live_state: Dict[str, Any], role: str) -> Optional[Dict[str, Any]]:
    """Same choice rule as backend/main.py kiosk_ask: least-loaded counter of that role."""
    counters = (live_state or {}).get("counters") or []
    matching = [c for c in counters if c.get("role") == role]
    pool = matching or [c for c in counters if c.get("role") != "Floor Greeter"]
    return min(pool, key=lambda c: c.get("queue_count", 0)) if pool else None


def _wait_estimate(counter: Optional[Dict[str, Any]], segment: str) -> int:
    if not counter:
        return 10
    return max(3, int(counter.get("avg_wait_mins", 8)) + (2 if segment == "Retail" else -2))


# --------------------------------------------------------------------------- deterministic engine


def rule_based_answer(query: str, guest_name: str, segment: str, sop_text: str, live_state: Dict[str, Any]) -> Dict[str, Any]:
    text, hinglish = normalise_query(query)
    hits = get_index(sop_text).search(text, top_k=4) if sop_text else []
    intent, confidence = detect_intent(text, hits[0][0].text if hits else "")
    amount = parse_amount(text)
    outage = _modifier_flags(live_state)["outage"]
    segment = segment if segment in SLA_MINS else "Retail"
    assisted = segment == "Senior" or bool(re.search(r"\b(help|assist|madad|don'?t know how|not comfortable)\b", text))

    # ---- digital deflection path
    digital = intent.digital
    notes: List[str] = []
    if intent.key == "transfer" and amount and amount >= DIGITAL_TRANSFER_LIMIT:
        digital = False
        notes.append(f"{format_inr(amount)} is above the ₹2L digital limit")
    if digital and outage and not intent.outage_safe:
        digital = False
        notes.append("Digital/UPI outage active, so it can't be deflected online")

    if digital and not assisted:
        channel = intent.outage_channel if outage and intent.outage_channel else intent.channel
        steps = intent.outage_steps if outage and intent.outage_steps else intent.steps
        return _result(
            True, intent.label, intent.reply, channel, list(steps), "Floor Greeter",
            f"{segment} guest {guest_name}: {intent.label}; deflected to {channel}.",
            "rules", hits, confidence, hinglish,
        )

    if digital and assisted:  # SOP: Seniors / guests needing help get assisted self-service
        counter = _pick_counter(live_state, "Floor Greeter")
        return _result(
            False, f"{intent.label} (Assisted)",
            f"Our Floor Greeter will help you do this at the self-service kiosk. It takes about 2 minutes, with no counter queue.",
            f"{counter.get('name', 'Lobby Zone') if counter else 'Lobby Zone'} (Floor Greeter)",
            ["Please wait at the Lobby Zone kiosk area.", "The Floor Greeter will walk you through it step by step.",
             f"You can also ask them to show you {intent.channel} for next time."],
            "Floor Greeter",
            f"{segment} guest {guest_name} needs assisted {intent.label.lower()} at the kiosk.",
            "rules", hits, confidence, hinglish,
        )

    # ---- physical triage path
    role = intent.role
    if intent.key == "transfer":
        role = "Teller"
    if intent.key == "certificate" and not digital:
        role = "CSO"
    if intent.key == "loan" and segment == "Priority":
        role = "RM"  # Priority clients' loans handled by their Relationship Manager
    docs = list(intent.docs)
    if intent.key == "cash" and amount is not None and amount < PAN_CASH_LIMIT:
        docs = [d for d in docs if d != "pan"]
    if intent.key == "wealth_sme" and not (amount and amount >= 1_000_000):
        docs = [d for d in docs if d != "signatory"]
    confirmed, missing, to_verify = document_status(text, docs)

    counter = _pick_counter(live_state, role)
    wait = _wait_estimate(counter, segment)
    cname = counter.get("name", f"{role} Counter") if counter else f"{role} Counter"
    doc_names = confirmed + to_verify + missing
    steps = [f"Proceed to {cname} ({role})."]
    if doc_names:
        steps.append(f"Keep ready: {', '.join(doc_names)}.")
    if missing:
        steps.append(f"Missing {', '.join(missing)}? Collect it first to avoid a repeat visit.")
    fast = " (Priority fast-track, SLA 10 min)" if segment in ("Senior", "Priority") else ""
    steps.append(f"Estimated wait: ~{wait} minutes{fast}.")

    label = intent.label
    amt = f" ({format_inr(amount)})" if amount else ""
    reply = f"I've booked you a Smart Token for {cname} ({role}) for {label}{amt}."
    if notes:
        reply += f" Note: {'; '.join(notes)}."
    if doc_names:
        reply += f" Please keep {', '.join(doc_names[:3])} ready."

    brief = f"{segment} guest {guest_name}: {label}{amt}"
    if confirmed:
        brief += f"; confirmed {', '.join(confirmed)}"
    if missing:
        brief += f"; MISSING {', '.join(missing)}"
    if to_verify:
        brief += f"; verify {', '.join(to_verify)}"
    if notes:
        brief += f" ({notes[0]})"
    return _result(False, label, reply, f"{cname} ({role})", steps, role, brief + ".", "rules", hits, confidence, hinglish)


def _result(digital, intent, reply, channel, steps, role, brief, engine, hits, confidence, hinglish) -> Dict[str, Any]:
    return {
        "is_digital_eligible": bool(digital),
        "intent": intent,
        "reply_text": reply,
        "redirect_channel": channel,
        "redirect_steps": steps,
        "recommended_role": role if role in ROLES else "CSO",
        "rag_staff_brief": brief[:240],
        "engine": engine,
        "confidence": round(float(confidence), 2),
        "is_hinglish": hinglish,
        "sop_sources": [{"heading": c.heading, "score": s, "text": c.text[:300]} for c, s in hits],
    }


# --------------------------------------------------------------------------- LLM layer

_SYSTEM = (
    "You are the walk-in kiosk assistant of an Indian bank branch. Answer ONLY from the SOP excerpts provided. "
    "Decide whether the guest's task can be done digitally (app/UPI/ATM/passbook kiosk) or needs a counter. "
    "If a Digital/UPI Outage is active, never send guests to the app or UPI (ATM and passbook kiosk are allowed). "
    "Senior and Priority guests get fast-track routing (SLA 10 min). Mention required documents. "
    "Write reply_text and redirect_steps in the REPLY LANGUAGE given. "
    "Return ONLY a JSON object with keys: is_digital_eligible (bool), intent (short title), reply_text (1-2 friendly "
    "sentences), redirect_channel (str), redirect_steps (2-4 short strings), recommended_role (one of Teller, CSO, "
    "Loan Officer, RM, Floor Greeter), rag_staff_brief (one sentence for the employee: need, amount, documents "
    "confirmed or still to verify)."
)


def _build_prompt(query, guest_name, segment, live_state, draft) -> str:
    ls = live_state or {}
    counters = [
        f"{c.get('id')} {c.get('role')}: {c.get('queue_count')} waiting, {c.get('avg_wait_mins')}m"
        for c in ls.get("counters") or []
    ]
    sources = "\n\n".join(f"[{s['heading']}]\n{s['text']}" for s in draft["sop_sources"]) or "(no SOP excerpt matched)"
    hint = {k: draft[k] for k in ("is_digital_eligible", "intent", "recommended_role", "redirect_channel")}
    return (
        f"SOP EXCERPTS:\n{sources}\n\n"
        f"LIVE BRANCH: phase={ls.get('timeline_phase')}; modifiers={ls.get('active_modifiers') or []}; "
        f"counters=[{'; '.join(counters)}]\n\n"
        f"GUEST: name={guest_name}; segment={segment}\nQUERY: {query}\n"
        f"REPLY LANGUAGE: {'simple Hinglish (Roman script)' if draft.get('is_hinglish') else 'English only'}\n\n"
        f"RULE-ENGINE SUGGESTION (use it unless the SOP clearly says otherwise): {json.dumps(hint)}\n"
        f"Suggested steps: {json.dumps(draft['redirect_steps'])}"
    )


def _post_json(url: str, payload: Dict[str, Any], headers: Dict[str, str]) -> Dict[str, Any]:
    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers={"Content-Type": "application/json", **headers})
    with urllib.request.urlopen(req, timeout=LLM_TIMEOUT_S) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _call_gemini(prompt: str) -> Optional[Dict[str, Any]]:
    key = env("GEMINI_API_KEY")
    if not key:
        return None
    model = env("GEMINI_MODEL", "gemini-3.5-flash-lite")
    try:  # official SDK if installed
        from google import genai  # type: ignore

        client = genai.Client(api_key=key)
        resp = client.models.generate_content(
            model=model, contents=prompt,
            config={"system_instruction": _SYSTEM, "response_mime_type": "application/json", "temperature": 0.2},
        )
        return json.loads(resp.text)
    except ImportError:
        pass
    data = _post_json(  # stdlib REST fallback: no extra dependency needed
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        {
            "systemInstruction": {"parts": [{"text": _SYSTEM}]},
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
        },
        {"x-goog-api-key": key},
    )
    return json.loads(data["candidates"][0]["content"]["parts"][0]["text"])


def _call_groq(prompt: str) -> Optional[Dict[str, Any]]:
    key = env("GROQ_API_KEY")
    if not key:
        return None
    data = _post_json(
        "https://api.groq.com/openai/v1/chat/completions",
        {
            "model": env("GROQ_MODEL", "llama-3.3-70b-versatile"),
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
            "messages": [{"role": "system", "content": _SYSTEM}, {"role": "user", "content": prompt}],
        },
        {"Authorization": f"Bearer {key}"},
    )
    return json.loads(data["choices"][0]["message"]["content"])


def _llm_answer(prompt: str, cache_key: str) -> tuple:
    hit = _CACHE.get(cache_key)
    if hit and hit[0] > time.time():
        return hit[1], hit[2]
    for name, fn in (("gemini", _call_gemini), ("groq", _call_groq)):
        if _COOLDOWN.get(name, 0) > time.time():
            continue
        try:
            out = fn(prompt)
            if isinstance(out, dict):
                _CACHE[cache_key] = (time.time() + _CACHE_TTL_S, out, name)
                return out, name
        except urllib.error.HTTPError as exc:
            _COOLDOWN[name] = time.time() + (60 if exc.code == 429 else 20)
            _LAST_ERROR["msg"] = f"{name} HTTP {exc.code}"
        except Exception as exc:
            _COOLDOWN[name] = time.time() + 20
            _LAST_ERROR["msg"] = f"{name} {type(exc).__name__}: {str(exc)[:80]}"
    return None, None


def _apply_guardrails(llm: Dict[str, Any], draft: Dict[str, Any], outage: bool, intent: Intent) -> Dict[str, Any]:
    out = dict(draft)
    if isinstance(llm.get("reply_text"), str) and llm["reply_text"].strip():
        out["reply_text"] = llm["reply_text"].strip()[:400]
    if isinstance(llm.get("intent"), str) and llm["intent"].strip():
        out["intent"] = llm["intent"].strip()[:60]
    steps = llm.get("redirect_steps")
    if isinstance(steps, list) and steps and all(isinstance(s, str) for s in steps):
        out["redirect_steps"] = [s.strip()[:160] for s in steps[:5] if s.strip()]
    if isinstance(llm.get("rag_staff_brief"), str) and llm["rag_staff_brief"].strip():
        out["rag_staff_brief"] = llm["rag_staff_brief"].strip()[:240]

    # Hard rules the LLM may not override:
    llm_digital = llm.get("is_digital_eligible")
    if isinstance(llm_digital, bool) and llm_digital != draft["is_digital_eligible"]:
        # LLM may only make a case *more* conservative (send to a counter), never deflect a physical task,
        # and never deflect online during an outage.
        if llm_digital is False:
            out["is_digital_eligible"] = False
            role = llm.get("recommended_role")
            out["recommended_role"] = role if role in ROLES and role != "Floor Greeter" else (intent.role if intent is not GENERAL else "CSO")
    if not out["is_digital_eligible"]:
        role = llm.get("recommended_role")
        if role in ROLES and draft["is_digital_eligible"] is False and role != draft["recommended_role"]:
            # Accept a different counter only if the rule engine wasn't confident.
            if draft.get("confidence", 0) < 1.0:
                out["recommended_role"] = role
    else:
        if isinstance(llm.get("redirect_channel"), str) and llm["redirect_channel"].strip():
            out["redirect_channel"] = llm["redirect_channel"].strip()[:80]
        if outage and re.search(r"\b(app|upi|net\s*banking|mobile banking)\b", out["redirect_channel"], re.I):
            out["redirect_channel"] = draft["redirect_channel"]
            out["redirect_steps"] = draft["redirect_steps"]
    return out


# --------------------------------------------------------------------------- public API


def process_guest_query(
    query: str,
    guest_name: str = "Walk-in Guest",
    segment: str = "Retail",
    sop_text: str = "",
    live_state: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Classify and answer a walk-in request. Never raises."""
    live_state = live_state or {}
    try:
        draft = rule_based_answer(query or "", guest_name or "Guest", segment or "Retail", sop_text or "", live_state)
    except Exception as exc:  # last-resort answer keeps /kiosk/ask alive
        return _result(False, "General Branch Inquiry", "I've booked you a token for our Customer Service desk.",
                       "CSO Counter", ["Proceed to the CSO counter with your Aadhaar and PAN."], "CSO",
                       f"{segment} guest {guest_name}: {query}"[:240], f"safe-fallback ({type(exc).__name__})", [], 0, False)

    if env_flag("RAG_DISABLE_LLM", False) or not (env("GEMINI_API_KEY") or env("GROQ_API_KEY")):
        _log(draft, query, 0.0, "no API key / LLM disabled")
        return draft
    started = time.time()
    try:
        text, _ = normalise_query(query)
        intent, _ = detect_intent(text)
        outage = _modifier_flags(live_state)["outage"]
        cache_key = json.dumps([text, segment, live_state.get("active_modifiers"), draft["redirect_channel"]])
        llm, provider = _llm_answer(_build_prompt(query, guest_name, segment, live_state, draft), cache_key)
        if not llm:
            _log(draft, query, time.time() - started, _LAST_ERROR.get("msg", "LLM unavailable (cooldown)"))
            return draft
        final = _apply_guardrails(llm, draft, outage, intent)
        final["engine"] = provider
        _log(final, query, time.time() - started)
        return final
    except Exception as exc:
        _log(draft, query, time.time() - started, f"{type(exc).__name__}")
        return draft


def _log(result: Dict[str, Any], query: str, seconds: float, fallback_reason: str = "") -> None:
    engine = result.get("engine", "rules")
    why = f" | fallback: {fallback_reason}" if fallback_reason else ""
    LOG.info(
        "[RAG] engine=%s (%.1fs) | %r -> %s, role=%s%s",
        engine.upper(), seconds, (query or "")[:60],
        "DIGITAL" if result.get("is_digital_eligible") else "COUNTER",
        result.get("recommended_role"), why,
    )
