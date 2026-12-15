import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Award,
  Banknote,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Crown,
  Database,
  FileCheck2,
  FileSearch,
  GitBranch,
  Globe,
  Home,
  KeyRound,
  Languages,
  List,
  Loader2,
  MapPin,
  MousePointerClick,
  Printer,
  QrCode,
  RotateCcw,
  ScanText,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Ticket,
  TicketCheck,
  User,
  Users,
  WifiOff,
  Zap,
} from 'lucide-react';
import { askKiosk, getConnectionMode } from '../../api/client';
import {
  chooseBestAvailableCounter,
  expectedFinishTime,
  fastTrackSavedMins,
  formatClockTime,
  getNowServingRemainingMins,
  queueClearTime,
  sortTokensByPriority,
  totalFor,
  useBranchStore,
  waitFor,
} from './branchStore';
import { getServiceMinutes } from './serviceTimes';
import {
  buildFallbackKioskResponse,
  KIOSK_LANGUAGES,
  KIOSK_UI_STRINGS,
  QUICK_REQUEST_TRANSLATIONS,
  resolveQuickRequestKey,
} from './translations';

const KIOSK_FONT_STACK =
  "'Noto Sans', 'Noto Sans Devanagari', 'Noto Sans Telugu', 'Noto Sans Tamil', 'Noto Sans Kannada', 'Noto Sans Malayalam', 'Noto Sans Bengali', 'Nirmala UI', 'Kohinoor Devanagari', system-ui, -apple-system, sans-serif";

const SEGMENTS = [
  {
    value: 'Retail',
    label: 'Retail',
    subtitle: 'Regular Queue',
    icon: User,
    activeClass: 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  {
    value: 'Priority',
    label: 'Priority',
    subtitle: 'Wealth & SME Desk',
    icon: Crown,
    activeClass: 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  {
    value: 'Senior',
    label: 'Senior',
    subtitle: 'Fast-Track Care',
    icon: Award,
    activeClass: 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
];

const QUICK_CHIPS = [
  { label: 'Check balance & mini statement', category: 'Self-Service', icon: Smartphone },
  { label: 'Print my passbook', category: 'Self-Service', icon: BookOpen },
  { label: 'Reset ATM PIN / UPI', category: 'Self-Service', icon: KeyRound },
  { label: 'Apply for ₹25L home loan', category: 'Advisory', icon: Home },
  { label: 'Failed EMI auto-debit dispute', category: 'Dispute', icon: AlertCircle },
  { label: 'SME vendor GST RTGS', category: 'Corporate', icon: Building2 },
  { label: 'Withdraw ₹60,000 cash', category: 'Teller', icon: Banknote },
];

const PIPELINE_STEP_ICONS = [
  ScanText,
  Database,
  FileSearch,
  Activity,
  GitBranch,
  Languages,
  Sparkles,
];

// Deterministic QR matrix pattern for visual scannable preview
const QR_PATTERN = [
  '1111111010101111111',
  '1000001001101000001',
  '1011101010001011101',
  '1011101001101011101',
  '1011101011001011101',
  '1000001010101000001',
  '1111111010101111111',
  '0000000011010000000',
  '1011011101101101011',
  '0100100110010010100',
  '1101101011101101110',
  '0000000010010100101',
  '1111111011101011011',
  '1000001001010100100',
  '1011101010111011101',
  '1011101001001001010',
  '1011101011101110111',
  '1000001010010010001',
  '1111111011011011101',
];

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getPreferredRoleFromQuery(queryText = '', segment = 'Retail') {
  const q = queryText.toLowerCase();
  if (q.includes('loan') || q.includes('mortgage')) {
    return segment === 'Priority' ? 'RM' : 'Loan Officer';
  }
  if (q.includes('sme') || q.includes('gst') || q.includes('rtgs') || q.includes('fd') || q.includes('wealth')) {
    return 'RM';
  }
  if (q.includes('cash') || q.includes('withdraw') || q.includes('deposit') || q.includes('pension')) {
    return 'Teller';
  }
  return 'CSO';
}

function getRetrievedDocChips(queryText = '') {
  const q = queryText.toLowerCase();
  if (
    q.includes('balance') ||
    q.includes('mini') ||
    q.includes('statement') ||
    q.includes('passbook') ||
    q.includes('pin') ||
    q.includes('upi')
  ) {
    return ['bank_sop.md', 'Digital Self-Service SOP', 'Green PIN & Kiosk Rules'];
  }
  if (q.includes('loan')) {
    return ['bank_sop.md', 'Home Loan Docs Checklist', 'SLA Escalation Matrix'];
  }
  if (q.includes('emi') || q.includes('dispute') || q.includes('nach')) {
    return ['bank_sop.md', 'EMI & NACH Dispute SOP', 'CSO Triage Rules'];
  }
  if (q.includes('sme') || q.includes('gst') || q.includes('rtgs')) {
    return ['bank_sop.md', 'SME & Dual-Auth SOP', 'RM Priority Routing'];
  }
  if (q.includes('cash') || q.includes('withdraw')) {
    return ['bank_sop.md', 'Cash & PAN >= ₹50K SOP', 'Teller SLA Rules'];
  }
  return ['bank_sop.md', 'Counter Triage SOP', 'SLA Priority Matrix'];
}

function createInitialPipelineSteps() {
  return PIPELINE_STEP_ICONS.map((_, idx) => ({
    index: idx,
    status: 'pending',
    elapsedSec: null,
    docs: [],
  }));
}

function getStepVisualConfig(response, queryText) {
  const combined = `${queryText || ''} ${response?.redirect_channel || ''} ${response?.reply_text || ''} ${(
    response?.redirect_steps || []
  ).join(' ')}`.toLowerCase();

  if (!response?.is_digital_eligible) {
    return {
      mode: 'counter',
      icons: [Ticket, Users, ShieldCheck],
      fallbackChips: ['Smart Token', 'Counter Desk', 'Verify Docs'],
      screenTitle: 'Counter Priority Guide',
    };
  }
  if (combined.includes('passbook') || combined.includes('printer')) {
    return {
      mode: 'passbook',
      icons: [Printer, BookOpen, ShieldCheck],
      fallbackChips: ['Lobby Kiosk', 'Insert Passbook', 'Print Entries'],
      screenTitle: 'Passbook Kiosk',
    };
  }
  if (combined.includes('pin') || combined.includes('upi') || combined.includes('card')) {
    return {
      mode: 'pin',
      icons: [KeyRound, CreditCard, ShieldCheck],
      fallbackChips: ['Mobile Banking', 'Cards', 'Reset PIN'],
      screenTitle: 'Bank App · Cards',
    };
  }
  if (combined.includes('balance') || combined.includes('mini') || combined.includes('statement')) {
    return {
      mode: 'balance',
      icons: [Smartphone, List, ShieldCheck],
      fallbackChips: ['Accounts', 'Mini Statement', 'Download PDF'],
      screenTitle: 'Bank App · Accounts',
    };
  }
  return {
    mode: 'digital',
    icons: [Smartphone, MousePointerClick, ShieldCheck],
    fallbackChips: ['Mobile Banking', 'Services', 'Confirm OTP'],
    screenTitle: 'Bank Mobile App',
  };
}

function extractMenuChips(steps = [], fallbackChips = []) {
  const arrowStep = steps.find((s) => s.includes('->'));
  if (arrowStep) {
    const rawParts = arrowStep
      .split('->')
      .map((part) =>
        part
          .replace(/^(open|tap|select|choose)\s+/i, '')
          .replace(/\.$/, '')
          .trim()
      )
      .filter(Boolean);
    if (rawParts.length >= 2) {
      return rawParts.slice(0, 3);
    }
  }
  return fallbackChips;
}

function stripInstructionFromBrief(brief = '') {
  return brief.replace(/\s*\[System Instruction:[^\]]*\]/gi, '').trim();
}

function TimerRingBadge() {
  return (
    <div className="relative h-9 w-9 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden="true">
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-emerald-200"
        />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeDasharray="94.2"
          strokeDashoffset="22"
          strokeLinecap="round"
          className="text-emerald-600 animate-pulse"
        />
      </svg>
      <Clock className="h-4 w-4 text-emerald-700 absolute" />
    </div>
  );
}

function ScannableQRGraphic() {
  return (
    <div className="bg-white p-3.5 rounded-2xl border-2 border-emerald-200 shadow-sm inline-flex flex-col items-center gap-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
        <QrCode className="h-3.5 w-3.5" />
        <span>Instant App Launch</span>
      </div>
      <div className="relative p-1 rounded-xl overflow-hidden bg-white">
        <svg
          viewBox="0 0 19 19"
          className="w-28 h-28 text-slate-900 relative z-0"
          role="img"
          aria-label="Mobile Banking QR Code"
        >
          <rect width="19" height="19" fill="white" />
          {QR_PATTERN.map((row, r) =>
            row.split('').map((cell, c) =>
              cell === '1' ? (
                <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="currentColor" />
              ) : null
            )
          )}
        </svg>
        <div
          className="kiosk-qr-scanline pointer-events-none absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_8px_rgba(16,185,129,0.8)] z-10"
          aria-hidden="true"
        />
      </div>
      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
        <Smartphone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
        <span>Point phone camera here</span>
      </div>
    </div>
  );
}

function CssPhoneMockup({ screenTitle, menuChips, activeStepIdx, steps }) {
  const highlightedChipIdx = Math.min(activeStepIdx, Math.max(0, menuChips.length - 1));
  const currentStepText = steps[activeStepIdx] || steps[0] || '';

  return (
    <div className="mx-auto w-52 rounded-[26px] border-[5px] border-slate-900 bg-slate-900 p-1.5 shadow-lg">
      <div className="mx-auto mb-1.5 h-1.5 w-14 rounded-full bg-slate-700" />
      <div className="rounded-[18px] bg-gradient-to-b from-emerald-50 via-white to-slate-50 p-3 space-y-2.5">
        <div className="flex items-center justify-between border-b border-emerald-100 pb-1.5">
          <span className="text-[10px] font-bold text-emerald-800 truncate">{screenTitle}</span>
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
        </div>

        <div className="space-y-1.5">
          <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
            Tap Path
          </div>
          <div className="flex flex-col gap-1.5">
            {menuChips.map((chip, idx) => {
              const isHighlighted = idx === highlightedChipIdx;
              return (
                <div
                  key={`${chip}-${idx}`}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-300 ${
                    isHighlighted
                      ? 'bg-emerald-600 text-white shadow-sm scale-[1.03]'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  <span className="truncate">{chip}</span>
                  <ArrowRight
                    className={`h-3 w-3 shrink-0 ${
                      isHighlighted ? 'text-emerald-100' : 'text-slate-300'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg bg-emerald-100/70 border border-emerald-200 px-2 py-1.5 text-[10px] text-emerald-900 leading-snug">
          <span className="font-bold">Step {activeStepIdx + 1}: </span>
          <span className="line-clamp-2">{currentStepText}</span>
        </div>
      </div>
    </div>
  );
}

function ResultLanguageSwitcher({ language, onSelectLanguage, isTranslating, label }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 bg-white/90 border border-slate-200 rounded-xl px-2.5 py-1.5">
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 mr-1">
        <Globe className="h-3.5 w-3.5 text-indigo-600" />
        {isTranslating ? label.translatingOnly : label.resultLanguageLabel}
      </span>
      {KIOSK_LANGUAGES.map((lang) => {
        const active = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            disabled={isTranslating}
            onClick={() => onSelectLanguage(lang.code)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition disabled:opacity-60 ${
              active
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {lang.nativeName}
          </button>
        );
      })}
    </div>
  );
}

export default function GuestKiosk({ state, onStateUpdate }) {
  const { storeState, dispatch, nowMs } = useBranchStore();

  const [guestName, setGuestName] = useState('Ananya Sharma');
  const [segment, setSegment] = useState('Retail');
  const [language, setLanguage] = useState('English');
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [routedMeta, setRoutedMeta] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [translatingOnly, setTranslatingOnly] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  // English-only pipeline tracker state
  const [trackerVisible, setTrackerVisible] = useState(false);
  const [trackerCollapsed, setTrackerCollapsed] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState(createInitialPipelineSteps);
  const [totalElapsedSec, setTotalElapsedSec] = useState(0);
  const [usedFallbackBadge, setUsedFallbackBadge] = useState(false);

  const runIdRef = useRef(0);
  const deflectedCount = storeState.deflectedToday;
  const ui = KIOSK_UI_STRINGS[language] || KIOSK_UI_STRINGS.English;
  const currentLangObj = KIOSK_LANGUAGES.find((l) => l.code === language) || KIOSK_LANGUAGES[0];

  useEffect(() => {
    setActiveStepIdx(0);
  }, [response]);

  const updateStepAt = (idx, patch) => {
    setPipelineSteps((prev) =>
      prev.map((step, i) => (i === idx ? { ...step, ...patch } : step))
    );
  };

  const runSequentialStep = async (runId, idx, fnOrDelayMs) => {
    if (runIdRef.current !== runId) return null;
    updateStepAt(idx, { status: 'running' });
    const started = performance.now();
    let result = null;
    if (typeof fnOrDelayMs === 'function') {
      result = await fnOrDelayMs();
    } else {
      await waitMs(fnOrDelayMs);
    }
    if (runIdRef.current !== runId) return null;
    const elapsedSec = Math.max(0.1, (performance.now() - started) / 1000);
    updateStepAt(idx, { status: 'done', elapsedSec: elapsedSec.toFixed(1) });
    return { result, elapsedSec };
  };

  const handleAsk = async (textToSubmit) => {
    const q = (textToSubmit ?? query).trim();
    if (!q) return;

    const runId = ++runIdRef.current;
    const currentLang = KIOSK_LANGUAGES.find((l) => l.code === language) || KIOSK_LANGUAGES[0];

    setSubmitting(true);
    setErrorMsg('');
    setResponse(null);
    setRoutedMeta(null);
    setSubmittedQuery(q);
    setTrackerVisible(true);
    setTrackerCollapsed(false);
    setUsedFallbackBadge(false);
    setTotalElapsedSec(0);
    setPipelineSteps(createInitialPipelineSteps());

    const pipelineStart = performance.now();
    let apiResponse = null;
    let fallbackMode = false;

    try {
      // Step 1: Understanding your request
      await runSequentialStep(runId, 0, 420);
      if (runIdRef.current !== runId) return;

      // Step 2: RAG: searching bank knowledge base
      await runSequentialStep(runId, 1, 500);
      if (runIdRef.current !== runId) return;

      // Step 3: RAG: retrieving matching policies and procedures
      const matchedDocs = getRetrievedDocChips(q);
      await runSequentialStep(runId, 2, async () => {
        await waitMs(540);
        updateStepAt(2, { docs: matchedDocs });
      });
      if (runIdRef.current !== runId) return;

      // Step 4: Analysing customer segment and live counter load (reads live store)
      let liveLoadSummary = null;
      await runSequentialStep(runId, 3, async () => {
        const preferredRole = getPreferredRoleFromQuery(q, segment);
        const bestCounter = chooseBestAvailableCounter(storeState.counters, preferredRole);
        const estService = getServiceMinutes(q, bestCounter?.avgServiceMins || 3);
        const currentWait = bestCounter
          ? Math.round(
              queueClearTime(bestCounter) +
                getNowServingRemainingMins(storeState.nowServing?.[bestCounter.id], Date.now())
            )
          : 0;
        liveLoadSummary = {
          preferredRole,
          bestCounterId: bestCounter?.id || 'C-2',
          estService,
          currentWait,
        };
        await waitMs(460);
      });
      if (runIdRef.current !== runId) return;

      // Step 5: Deciding best route: self-service or counter
      updateStepAt(4, { status: 'running' });
      const step5Start = performance.now();
      try {
        const systemInstruction = `Respond entirely in ${currentLang.englishName}; keep numbers, app names and the ₹ symbol unchanged`;
        const outgoingQuery =
          currentLang.code === 'English' ? q : `${q} [System Instruction: ${systemInstruction}]`;

        const [res] = await Promise.all([
          askKiosk({
            query: outgoingQuery,
            guest_name: guestName.trim() || 'Walk-in Guest',
            segment,
            language: currentLang.code,
            system_instruction: systemInstruction,
          }),
          waitMs(460),
        ]);
        if (runIdRef.current !== runId) return;

        apiResponse = res;
        fallbackMode = getConnectionMode() === 'offline-mock';
        const step5Elapsed = Math.max(0.1, (performance.now() - step5Start) / 1000);
        updateStepAt(4, { status: 'done', elapsedSec: step5Elapsed.toFixed(1) });
      } catch {
        if (runIdRef.current !== runId) return;
        const step5Elapsed = Math.max(0.1, (performance.now() - step5Start) / 1000);
        updateStepAt(4, { status: 'error', elapsedSec: step5Elapsed.toFixed(1) });
        fallbackMode = true;
        apiResponse = buildFallbackKioskResponse(q, guestName, segment);
      }

      if (runIdRef.current !== runId) return;

      // Sync outcome with shared live store
      if (apiResponse.is_digital_eligible) {
        dispatch({ type: 'INCREMENT_DEFLECTED' });
      } else {
        const preferredRole = liveLoadSummary?.preferredRole || getPreferredRoleFromQuery(q, segment);
        const chosenCounter = chooseBestAvailableCounter(storeState.counters, preferredRole);
        const assignedCounterId = chosenCounter?.id || apiResponse.token_assigned?.assigned_counter || 'C-2';
        const tokenId = `T-${storeState.nextTokenSeq}`;
        const estServiceMins = getServiceMinutes(q, chosenCounter?.avgServiceMins || 3);
        const ragBrief = stripInstructionFromBrief(
          apiResponse.token_assigned?.rag_staff_brief ||
            `${segment} guest ${guestName.trim() || 'Walk-in Guest'}: "${q}". Verified documents ready.`
        );

        dispatch({
          type: 'ROUTE_KIOSK_COUNTER',
          payload: {
            name: guestName.trim() || 'Walk-in Guest',
            segment,
            service: q,
            ragStaffBrief: ragBrief,
            preferredRole,
            forcedTokenId: tokenId,
          },
        });

        // Compute immediate fallback snapshot in case token is later completed
        const simulatedToken = {
          id: tokenId,
          name: guestName.trim() || 'Walk-in Guest',
          segment,
          service: q,
          serviceMins: estServiceMins,
          createdAt: Date.now(),
        };
        const targetCounterObj = storeState.counters.find((c) => c.id === assignedCounterId) || chosenCounter;
        const simulatedCounter = targetCounterObj
          ? {
              ...targetCounterObj,
              tokens: sortTokensByPriority([...targetCounterObj.tokens, simulatedToken]),
            }
          : null;

        const nowSnap = Date.now();
        const sortedAfter = simulatedCounter ? sortTokensByPriority(simulatedCounter.tokens) : [];
        const aheadIdx = sortedAfter.findIndex((t) => t.id === tokenId);
        const waitVal = simulatedCounter
          ? Math.round(waitFor(simulatedToken, simulatedCounter, storeState.nowServing?.[assignedCounterId], nowSnap))
          : apiResponse.token_assigned?.wait_mins || 5;
        const totalVal = simulatedCounter
          ? Math.round(totalFor(simulatedToken, simulatedCounter, storeState.nowServing?.[assignedCounterId], nowSnap))
          : waitVal + estServiceMins;
        const doneClock = simulatedCounter
          ? expectedFinishTime(simulatedToken, simulatedCounter, storeState.nowServing?.[assignedCounterId], nowSnap)
          : formatClockTime(nowSnap + totalVal * 60000);
        const savedVal = simulatedCounter ? fastTrackSavedMins(simulatedToken, simulatedCounter) : 0;

        apiResponse = {
          ...apiResponse,
          redirect_channel: targetCounterObj
            ? `${targetCounterObj.name} (${targetCounterObj.role})`
            : apiResponse.redirect_channel,
          token_assigned: {
            ...(apiResponse.token_assigned || {}),
            token_id: tokenId,
            guest_name: guestName.trim() || 'Walk-in Guest',
            segment,
            intent: apiResponse.token_assigned?.intent || q,
            is_digital_eligible: false,
            assigned_counter: assignedCounterId,
            wait_mins: waitVal,
            status: 'Waiting',
            rag_staff_brief: ragBrief,
          },
        };

        setRoutedMeta({
          tokenId,
          counterId: assignedCounterId,
          guestsAhead: Math.max(0, aheadIdx),
          waitMins: waitVal,
          serviceMins: Math.round(estServiceMins),
          totalMins: totalVal,
          expectedDone: doneClock,
          savedMins: savedVal,
        });
      }

      // Step 6: Translating output to <selected language name>; skipped when English
      if (currentLang.code === 'English') {
        updateStepAt(5, { status: 'skipped', elapsedSec: null });
      } else {
        await runSequentialStep(runId, 5, 480);
        if (runIdRef.current !== runId) return;
      }

      // Step 7: AI analysis complete, preparing output
      await runSequentialStep(runId, 6, 400);
      if (runIdRef.current !== runId) return;

      const totalSec = Math.max(0.5, (performance.now() - pipelineStart) / 1000);
      setTotalElapsedSec(Number(totalSec.toFixed(1)));
      setUsedFallbackBadge(fallbackMode);
      setResponse(apiResponse);
      setTrackerCollapsed(true);

      if (onStateUpdate) {
        await onStateUpdate();
      }
    } catch {
      if (runIdRef.current !== runId) return;
      setErrorMsg('Unable to reach kiosk assistant right now. Showing fallback guidance.');
      setUsedFallbackBadge(true);
      setResponse(buildFallbackKioskResponse(q, guestName, segment));
      setTrackerCollapsed(true);
    } finally {
      if (runIdRef.current === runId) {
        setSubmitting(false);
      }
    }
  };

  // Re-run ONLY Step 6 when switching language on the result card
  const handleResultLanguageChange = async (nextLang) => {
    if (nextLang === language || submitting) return;
    setLanguage(nextLang);
    if (!response) return;

    setTranslatingOnly(true);
    const step6Start = performance.now();
    if (nextLang === 'English') {
      updateStepAt(5, { status: 'skipped', elapsedSec: null });
    } else {
      updateStepAt(5, { status: 'running' });
      await waitMs(400);
      const elapsed = Math.max(0.1, (performance.now() - step6Start) / 1000);
      updateStepAt(5, { status: 'done', elapsedSec: elapsed.toFixed(1) });
    }
    setTranslatingOnly(false);
  };

  const handleReset = () => {
    runIdRef.current += 1;
    setQuery('');
    setSubmittedQuery('');
    setResponse(null);
    setRoutedMeta(null);
    setErrorMsg('');
    setActiveStepIdx(0);
    setTrackerVisible(false);
    setTrackerCollapsed(false);
    setPipelineSteps(createInitialPipelineSteps());
    setTotalElapsedSec(0);
    setUsedFallbackBadge(false);
    setSubmitting(false);
    setTranslatingOnly(false);
  };

  const token = response?.token_assigned;

  // Live time estimates synced from shared store (recomputes whenever queue or 30s clock changes)
  const liveTokenTimeInfo = useMemo(() => {
    if (!token) return null;
    for (const c of storeState.counters) {
      const sorted = sortTokensByPriority(c.tokens);
      const idx = sorted.findIndex((t) => t.id === token.token_id);
      if (idx >= 0) {
        const liveTok = sorted[idx];
        const serving = storeState.nowServing?.[c.id];
        const w = Math.round(waitFor(liveTok, c, serving, nowMs));
        const tot = Math.round(totalFor(liveTok, c, serving, nowMs));
        const done = expectedFinishTime(liveTok, c, serving, nowMs);
        const saved = fastTrackSavedMins(liveTok, c);
        return {
          tokenId: liveTok.id,
          counterId: c.id,
          counterObj: c,
          guestsAhead: idx,
          waitMins: w,
          serviceMins: Math.round(liveTok.serviceMins),
          totalMins: tot,
          expectedDone: done,
          savedMins: saved,
        };
      }
    }
    if (routedMeta) {
      const cObj = storeState.counters.find((c) => c.id === routedMeta.counterId);
      return { ...routedMeta, counterObj: cObj };
    }
    return null;
  }, [token, storeState.counters, storeState.nowServing, nowMs, routedMeta]);

  const matchedCounter =
    liveTokenTimeInfo?.counterObj ||
    (token ? storeState.counters.find((c) => c.id === token.assigned_counter) : null);
  const activeSegmentMeta = SEGMENTS.find((s) => s.value === (token?.segment || segment)) || SEGMENTS[0];

  // English-only pipeline labels (Part 1 requirement)
  const englishPipelineLabels = [
    'Understanding your request',
    'RAG: searching bank knowledge base',
    'RAG: retrieving matching policies and procedures',
    'Analysing customer segment and live counter load',
    'Deciding best route: self-service or counter',
    `Translating output to ${currentLangObj.englishName}`,
    'AI analysis complete, preparing output',
  ];

  // Result card text translated only on the final card
  const displayOutcome = useMemo(() => {
    if (!response) return null;
    if (language === 'English') {
      return {
        title: response.is_digital_eligible
          ? ui.instantSelfService
          : token?.intent || 'Branch Service Request',
        description: response.reply_text,
        steps: response.redirect_steps || [],
        badgeLabel: response.is_digital_eligible ? ui.zeroQueueNeeded : `${token?.segment || segment} Priority`,
        channelBadge: response.redirect_channel,
      };
    }

    const reqKey = resolveQuickRequestKey(submittedQuery || query, Boolean(response.is_digital_eligible));
    const entry =
      QUICK_REQUEST_TRANSLATIONS[reqKey]?.[language] ||
      QUICK_REQUEST_TRANSLATIONS[reqKey]?.English;

    return {
      title: entry.title,
      description: entry.description,
      steps: entry.steps,
      badgeLabel: entry.badgeLabel,
      channelBadge: entry.channelBadge,
    };
  }, [response, language, submittedQuery, query, token, segment, ui]);

  const visualConfig = useMemo(
    () => getStepVisualConfig(response, submittedQuery || query),
    [response, submittedQuery, query]
  );
  const redirectSteps = displayOutcome?.steps || [];
  const menuChips = useMemo(
    () => extractMenuChips(redirectSteps, visualConfig.fallbackChips),
    [redirectSteps, visualConfig.fallbackChips]
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6" style={{ fontFamily: KIOSK_FONT_STACK }}>
      <style>{`
        @keyframes kioskStepReveal {
          0% { opacity: 0; transform: translateY(8px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes kioskResultSlideIn {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes kioskQrScan {
          0%, 100% { top: 4px; opacity: 0.45; }
          50% { top: calc(100% - 8px); opacity: 1; }
        }
        .kiosk-step-reveal {
          animation: kioskStepReveal 420ms ease-out both;
        }
        .kiosk-result-reveal {
          animation: kioskResultSlideIn 380ms ease-out both;
        }
        .kiosk-qr-scanline {
          animation: kioskQrScan 2.4s ease-in-out infinite;
        }
      `}</style>

      {/* Kiosk Header & Live Deflection Counter */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            Self-Service RAG Kiosk · {state?.branch_info?.branch_name || 'Main Urban Branch'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">
            How can we help you today?
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Skip unnecessary lines with instant digital self-service or smart priority counter routing.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-3 shrink-0 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
            <Zap className="h-5 w-5 text-emerald-300" />
          </div>
          <div>
            <div className="text-xl font-bold leading-none text-white tabular-nums transition-all duration-300">
              {deflectedCount}
            </div>
            <div className="text-xs text-emerald-200 mt-1">Guests Deflected Today</div>
          </div>
        </div>
      </div>

      {/* Main Walk-In Input Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        {/* Guest Name & Segment Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-1.5">
            <label htmlFor="kiosk-guest-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Visitor Name
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="kiosk-guest-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Customer Segment
            </span>
            <div className="grid grid-cols-3 gap-2">
              {SEGMENTS.map((seg) => {
                const Icon = seg.icon;
                const isSelected = segment === seg.value;
                return (
                  <button
                    key={seg.value}
                    type="button"
                    onClick={() => setSegment(seg.value)}
                    className={`rounded-xl border px-3 py-2 text-left transition flex items-center gap-2.5 ${
                      isSelected
                        ? seg.activeClass
                        : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-tight truncate">{seg.label}</div>
                      <div className="text-[11px] opacity-80 truncate">{seg.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Preferred Language Selector Row */}
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Globe className="h-3.5 w-3.5 text-indigo-600" />
            Preferred Language
          </span>
          <div className="flex flex-wrap gap-2">
            {KIOSK_LANGUAGES.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  disabled={submitting}
                  onClick={() => setLanguage(lang.code)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition disabled:opacity-60 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {lang.nativeName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Natural Language Query Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="space-y-2"
        >
          <label htmlFor="kiosk-query-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tell us what you need
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="kiosk-query-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'Check my mini statement' or 'Apply for ₹25L home loan'..."
              className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={submitting || !query.trim()}
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Analyzing...' : 'Check & Route'}
            </button>
          </div>
        </form>

        {/* 1-Click Quick Intent Chips */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              1-Click Quick Requests
            </span>
            <span className="text-[11px] text-slate-400">Tap any request for instant AI triage</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {QUICK_CHIPS.map((chip) => {
              const isSelected = query === chip.label;
              const ChipIcon = chip.icon;
              return (
                <button
                  key={chip.label}
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setQuery(chip.label);
                    handleAsk(chip.label);
                  }}
                  className={`group px-3.5 py-2 rounded-full text-xs font-medium border transition flex items-center gap-2 disabled:opacity-50 ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  <ChipIcon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isSelected ? 'text-indigo-100' : 'text-indigo-500 group-hover:text-indigo-600'
                    }`}
                  />
                  <span>{chip.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-indigo-500 text-indigo-100'
                        : 'bg-slate-200/70 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
                    }`}
                  >
                    {chip.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Processing Pipeline Tracker — ALWAYS ENGLISH */}
      {trackerVisible && (
        <div className="bg-white rounded-2xl border border-indigo-200 shadow-sm overflow-hidden transition-all">
          {trackerCollapsed ? (
            <div className="px-5 py-3 bg-indigo-50/60 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Analysed in {totalElapsedSec}s ✓
                </span>
                {usedFallbackBadge && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                    <WifiOff className="h-3 w-3" /> Mock Fallback
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setTrackerCollapsed(false)}
                className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1"
              >
                <span>AI is working on your request</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      AI is working on your request
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate max-w-md">
                      “{submittedQuery || query}”
                    </p>
                  </div>
                </div>

                {response && (
                  <button
                    type="button"
                    onClick={() => setTrackerCollapsed(true)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {pipelineSteps.map((step, idx) => {
                  const StepIcon = PIPELINE_STEP_ICONS[idx];
                  const label = englishPipelineLabels[idx];
                  const isRunning = step.status === 'running';
                  const isDone = step.status === 'done';
                  const isSkipped = step.status === 'skipped';
                  const isError = step.status === 'error';

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border px-3.5 py-2.5 transition flex flex-col gap-2 ${
                        isRunning
                          ? 'border-indigo-300 bg-indigo-50/70 animate-pulse'
                          : isDone
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : isError
                          ? 'border-rose-300 bg-rose-50/70'
                          : isSkipped
                          ? 'border-slate-200 bg-slate-50/60 opacity-65'
                          : 'border-slate-200/80 bg-white opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                              isRunning
                                ? 'bg-indigo-600 text-white'
                                : isDone
                                ? 'bg-emerald-100 text-emerald-700'
                                : isError
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <StepIcon className="h-4 w-4" />
                          </div>
                          <span
                            className={`text-xs sm:text-sm font-semibold truncate ${
                              isError
                                ? 'text-rose-800'
                                : isRunning || isDone
                                ? 'text-slate-900'
                                : 'text-slate-500'
                            }`}
                          >
                            {idx + 1}. {label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isRunning && (
                            <Loader2 className="h-4 w-4 text-indigo-600 animate-spin" />
                          )}
                          {isDone && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 tabular-nums">
                              <span>{step.elapsedSec}s</span>
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            </span>
                          )}
                          {isSkipped && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-600">
                              Skipped
                            </span>
                          )}
                          {isError && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                              <AlertCircle className="h-4 w-4 text-rose-600" />
                            </span>
                          )}
                        </div>
                      </div>

                      {idx === 2 && step.docs && step.docs.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pl-11">
                          {step.docs.map((doc) => (
                            <span
                              key={doc}
                              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white border border-emerald-200 text-emerald-800"
                            >
                              {doc}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dual Outcome Result Cards */}
      {response && response.is_digital_eligible === true && displayOutcome && (
        <div className="kiosk-result-reveal rounded-2xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 sm:p-6 shadow-md space-y-6">
          <div className="flex flex-col gap-3 border-b border-emerald-200/80 pb-4">
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <Smartphone className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white uppercase tracking-wide">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {displayOutcome.badgeLabel}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {displayOutcome.channelBadge}
                  </span>
                  {usedFallbackBadge && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                      <WifiOff className="h-3 w-3" /> {ui.mockFallback}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1.5">
                  {displayOutcome.title}
                </h3>
                <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                  {displayOutcome.description}
                </p>
              </div>
            </div>

            <ResultLanguageSwitcher
              language={language}
              onSelectLanguage={handleResultLanguageChange}
              isTranslating={translatingOnly}
              label={ui}
            />
          </div>

          {/* Visual Step Flow + CSS Phone Mockup + Scannable QR */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <TimerRingBadge />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  {ui.completeIn60}
                </h4>
                <p className="text-[11px] text-emerald-700">{ui.tapPreviewHint}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/85 border border-emerald-200/80 p-4 sm:p-5 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start gap-3 md:gap-2">
                {redirectSteps.map((step, idx) => {
                  const StepIcon = visualConfig.icons[idx] || ShieldCheck;
                  const isActive = activeStepIdx === idx;
                  return (
                    <React.Fragment key={idx}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveStepIdx(idx)}
                        onFocus={() => setActiveStepIdx(idx)}
                        onClick={() => setActiveStepIdx(idx)}
                        style={{ animationDelay: `${idx * 120}ms` }}
                        className={`kiosk-step-reveal flex-1 flex md:flex-col items-center md:text-center gap-3 md:gap-2.5 p-2.5 rounded-xl transition cursor-pointer text-left ${
                          isActive
                            ? 'bg-emerald-50/90 ring-2 ring-emerald-500/40 shadow-sm'
                            : 'hover:bg-emerald-50/50'
                        }`}
                      >
                        <div
                          className={`relative h-12 w-12 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                            isActive
                              ? 'bg-emerald-600 text-white scale-110 shadow-md'
                              : 'bg-emerald-100 text-emerald-700 border-2 border-emerald-300'
                          }`}
                        >
                          <StepIcon className="h-5 w-5" />
                          <span
                            className={`absolute -top-1 -right-1 h-5 w-5 rounded-full text-[10px] font-extrabold flex items-center justify-center border ${
                              isActive
                                ? 'bg-slate-900 text-white border-white'
                                : 'bg-white text-emerald-800 border-emerald-300'
                            }`}
                          >
                            {idx + 1}
                          </span>
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                          {step}
                        </span>
                      </button>

                      <div className="flex md:flex-col items-center justify-center md:pt-5 px-4 md:px-0 shrink-0">
                        <div className="hidden md:flex items-center gap-1 text-emerald-400">
                          <span className="w-5 border-t-2 border-dashed border-emerald-300" />
                          <ArrowRight className="h-4 w-4 text-emerald-500 shrink-0" />
                          <span className="w-5 border-t-2 border-dashed border-emerald-300" />
                        </div>
                        <div className="flex md:hidden items-center gap-1 text-emerald-500 pl-4">
                          <span className="h-4 border-l-2 border-dashed border-emerald-300" />
                          <ArrowDown className="h-3.5 w-3.5 text-emerald-500" />
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}

                <div
                  style={{ animationDelay: `${redirectSteps.length * 120}ms` }}
                  className="kiosk-step-reveal flex md:flex-col items-center md:text-center gap-3 md:gap-2.5 p-2.5 shrink-0"
                >
                  <div className="h-12 w-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md ring-4 ring-emerald-100">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-emerald-800">{ui.done}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center pt-1">
              <div className="md:col-span-7 flex flex-col sm:flex-row items-center gap-4 bg-white/80 border border-emerald-200/80 rounded-2xl p-4 shadow-sm">
                <CssPhoneMockup
                  screenTitle={visualConfig.screenTitle}
                  menuChips={menuChips}
                  activeStepIdx={activeStepIdx}
                  steps={redirectSteps}
                />
                <div className="space-y-2 text-center sm:text-left">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    {ui.interactivePreview}
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ui.interactivePreviewDesc}
                  </p>
                </div>
              </div>

              <div className="md:col-span-5 flex justify-center md:justify-end">
                <ScannableQRGraphic />
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-emerald-200/70">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-emerald-800 font-medium flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                {ui.noTokenNeeded}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" /> {ui.newRequest}
              </button>
            </div>
            {/* Part 3: Self-service time summary at very bottom */}
            <div className="flex items-center gap-2 rounded-xl bg-emerald-100/70 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-900">
              <Clock className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>{ui.selfServiceTimeSummary}</span>
            </div>
          </div>
        </div>
      )}

      {response && response.is_digital_eligible === false && token && displayOutcome && (
        <div className="kiosk-result-reveal bg-white rounded-2xl border-2 border-indigo-300 shadow-lg overflow-hidden">
          {/* Printable Pass Top Header */}
          <div className="bg-indigo-600 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center">
                <TicketCheck className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                  {ui.smartTokenPass} · {state?.branch_info?.branch_id || 'BR-04'}
                </div>
                <h3 className="text-lg font-bold leading-tight">
                  {token.guest_name} — {language === 'English' ? token.intent : displayOutcome.title}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {usedFallbackBadge && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  <WifiOff className="h-3 w-3" /> {ui.mockFallback}
                </span>
              )}
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${activeSegmentMeta.badgeClass}`}
              >
                {token.segment} Priority
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Printer className="h-3.5 w-3.5" /> {ui.printPass}
              </button>
            </div>
          </div>

          {/* Result Language Switcher Bar */}
          <div className="px-6 py-2.5 bg-indigo-50/60 border-b border-indigo-100">
            <ResultLanguageSwitcher
              language={language}
              onSelectLanguage={handleResultLanguageChange}
              isTranslating={translatingOnly}
              label={ui}
            />
          </div>

          {/* Ticket Stub Key Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-dashed divide-slate-300 bg-slate-50/70 border-b border-dashed border-slate-300">
            <div className="p-5 text-center sm:text-left">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {ui.tokenNumber}
              </div>
              <div className="text-4xl font-black tracking-tight text-indigo-700 mt-1">
                {liveTokenTimeInfo?.tokenId || token.token_id}
              </div>
              <div className="text-xs text-slate-500 mt-1">Status: {token.status}</div>
            </div>

            <div className="p-5 text-center sm:text-left">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                <MapPin className="h-3.5 w-3.5 text-indigo-500" /> {ui.assignedCounter}
              </div>
              <div className="mt-1 flex items-baseline justify-center sm:justify-start gap-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  {matchedCounter?.name || token.assigned_counter}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-xs font-bold">
                  {liveTokenTimeInfo?.counterId || token.assigned_counter}
                </span>
              </div>
              <div className="text-xs font-medium text-indigo-700 mt-1">
                {matchedCounter?.role
                  ? `${matchedCounter.role} Desk`
                  : displayOutcome.channelBadge || 'Branch Desk'}
              </div>
            </div>

            <div className="p-5 text-center sm:text-left">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                <Clock className="h-3.5 w-3.5 text-indigo-500" /> {ui.estimatedWait}
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mt-1 tabular-nums transition-all duration-300">
                {(liveTokenTimeInfo?.waitMins ?? token.wait_mins) === 0 ? (
                  ui.noWait
                ) : (
                  <>
                    ~{liveTokenTimeInfo?.waitMins ?? token.wait_mins}{' '}
                    <span className="text-base font-semibold text-slate-500">{ui.mins}</span>
                  </>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {matchedCounter?.staff
                  ? `Officer: ${matchedCounter.staff}`
                  : 'Optimized live queue'}
              </div>
            </div>
          </div>

          {/* Counter Directions & Staff RAG Pre-Read Confirmation */}
          <div className="p-6 space-y-5">
            <p className="text-sm font-medium text-slate-800">{displayOutcome.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <ArrowRight className="h-3.5 w-3.5 text-indigo-600" /> {ui.directionsTitle}
                </h4>
                <ol className="space-y-2">
                  {redirectSteps.map((step, idx) => {
                    const StepIcon = visualConfig.icons[idx] || ShieldCheck;
                    return (
                      <li
                        key={idx}
                        style={{ animationDelay: `${idx * 100}ms` }}
                        className="kiosk-step-reveal flex items-start gap-3 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                      >
                        <span className="h-7 w-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                          <StepIcon className="h-3.5 w-3.5" />
                        </span>
                        <span className="leading-snug">{step}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <FileCheck2 className="h-4 w-4 text-emerald-600" />
                    {ui.staffBriefSynced} {liveTokenTimeInfo?.counterId || token.assigned_counter}
                  </div>
                  <p className="text-xs text-emerald-900/80 mt-1">{ui.staffBriefDesc}</p>
                </div>
                <div className="bg-white border border-emerald-200 rounded-lg p-3 text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">{ui.syncedBriefLabel} </span>
                  {stripInstructionFromBrief(token.rag_staff_brief)}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <span className="text-xs text-slate-500">
                Issued at {state?.branch_info?.current_time || 'Now'} · {state?.timeline_phase}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <RotateCcw className="h-3.5 w-3.5" /> {ui.serveNextGuest}
              </button>
            </div>

            {/* Part 3: Counter Time Summary Box at the very bottom */}
            {liveTokenTimeInfo && (
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center sm:text-left">
                  <div className="bg-white rounded-xl border border-indigo-100 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {ui.timeSummaryTokenNo}
                    </div>
                    <div className="text-sm font-extrabold text-indigo-700 mt-0.5 tabular-nums">
                      {liveTokenTimeInfo.tokenId}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-indigo-100 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {ui.timeSummaryGuestsAhead}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      {liveTokenTimeInfo.guestsAhead}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-indigo-100 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {ui.timeSummaryEstWait}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      {liveTokenTimeInfo.waitMins === 0
                        ? ui.noWait
                        : `~${liveTokenTimeInfo.waitMins} ${ui.minUnit}`}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-indigo-100 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {ui.timeSummaryEstService}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      ~{liveTokenTimeInfo.serviceMins} {ui.minUnit}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-indigo-100 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {ui.timeSummaryTotalTime}
                    </div>
                    <div className="text-sm font-extrabold text-indigo-800 mt-0.5 tabular-nums">
                      ~{liveTokenTimeInfo.totalMins} {ui.minUnit}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-indigo-100 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {ui.timeSummaryExpectedDone}
                    </div>
                    <div className="text-sm font-extrabold text-emerald-700 mt-0.5 tabular-nums">
                      {liveTokenTimeInfo.expectedDone}
                    </div>
                  </div>
                </div>

                {(token.segment === 'Priority' || token.segment === 'Senior') && (
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900 bg-amber-100/80 border border-amber-300 rounded-xl px-3 py-1.5">
                    <Crown className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                    <span>
                      {ui.fastTrackApplied}, ~{Math.max(1, liveTokenTimeInfo.savedMins)} {ui.minUnit}{' '}
                      {ui.savedLabel}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
