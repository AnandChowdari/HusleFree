import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  Award,
  Banknote,
  BellRing,
  Briefcase,
  Building2,
  Check,
  CheckCircle,
  Clock,
  Compass,
  Copy,
  Crown,
  FileText,
  Handshake,
  Headphones,
  KeyRound,
  Megaphone,
  MessageSquareQuote,
  MonitorSmartphone,
  Printer,
  ShieldAlert,
  Smartphone,
  Star,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import { completeToken } from '../../api/client';

const DEFAULT_HOME_COUNTER = {
  'EMP-01': 'C-1',
  'EMP-02': 'C-2',
  'EMP-03': 'C-3',
  'EMP-04': 'C-4',
  'EMP-05': 'C-5',
};

const ROLE_META = {
  Teller: {
    icon: Banknote,
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    accent: 'text-sky-700',
    sopFocus: 'Verify PAN for cash >= ₹50,000; fast-track Senior Citizen pensions with PPO & passbook.',
  },
  CSO: {
    icon: Headphones,
    badge: 'bg-violet-100 text-violet-800 border-violet-200',
    accent: 'text-violet-700',
    sopFocus: 'Confirm Aadhaar + PAN for KYC, or Loan ID + mandate ref for NACH/EMI disputes.',
  },
  'Loan Officer': {
    icon: Briefcase,
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    accent: 'text-indigo-700',
    sopFocus: 'Pre-check PAN, Aadhaar, 6-month salary slips / 2-yr ITR & bank statements before sanction review.',
  },
  RM: {
    icon: Handshake,
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    accent: 'text-amber-700',
    sopFocus: 'Prioritize SME dual-authorization settlements, GST RTGS & high-value FD/Wealth renewals.',
  },
  'Floor Greeter': {
    icon: Megaphone,
    badge: 'bg-teal-100 text-teal-800 border-teal-200',
    accent: 'text-teal-700',
    sopFocus: 'Intercept routine visitors at the lobby entrance and deflect digital-eligible tasks to Kiosk/ATM.',
  },
};

const COUNTER_STATUS_STYLES = {
  Overloaded: 'bg-rose-100 text-rose-800 border-rose-300',
  Busy: 'bg-amber-100 text-amber-800 border-amber-300',
  Normal: 'bg-emerald-100 text-emerald-800 border-emerald-300',
};

const SEGMENT_PRIORITY_ORDER = {
  Senior: 0,
  Priority: 0,
  Retail: 1,
};

const TIMELINE_WINDOWS = [
  { id: '1-5', label: 'Days 1–5', tag: 'Salary' },
  { id: '6-10', label: 'Days 6–10', tag: 'EMI' },
  { id: '11-20', label: 'Days 11–20', tag: 'Advisory' },
  { id: '21-25', label: 'Days 21–25', tag: 'SME' },
  { id: '26-31', label: 'Days 26–31', tag: 'Closing' },
];

const LOBBY_DEFLECTION_SCRIPTS = [
  {
    id: 'mini-statement',
    visitorNeed: 'Balance Inquiry / Mini Statement',
    targetChannel: 'Mobile App or Lobby ATM',
    savesMins: '~18 mins',
    icon: Smartphone,
    script:
      'Welcome! You can view and download your last 10 transactions in 15 seconds on the Mobile App (Accounts -> Mini Statement) or tap "Mini Statement" at our Self-Service ATM to your left—zero wait needed.',
  },
  {
    id: 'passbook-print',
    visitorNeed: 'Passbook Printing & Update',
    targetChannel: 'Automated Passbook Kiosk',
    savesMins: '~16 mins',
    icon: Printer,
    script:
      'Good day! Our Automated Passbook Printer Kiosk right beside the entrance prints updated entries in under 30 seconds without waiting for a Teller counter.',
  },
  {
    id: 'pin-upi',
    visitorNeed: 'ATM PIN Reset / UPI Help',
    targetChannel: 'ATM Green PIN / Mobile App',
    savesMins: '~14 mins',
    icon: KeyRound,
    script:
      'You can reset your ATM PIN or unblock UPI instantly via Mobile Banking (Cards -> Manage PIN) or Green PIN at the lobby ATM—no counter token required.',
  },
  {
    id: 'kiosk-triage',
    visitorNeed: 'Loans, Cash > ₹50k or Disputes',
    targetChannel: 'Self-Service RAG Kiosk (/kiosk)',
    savesMins: 'Prevents Wasted Turns',
    icon: FileText,
    script:
      'Let us verify your required documents at the Self-Service Kiosk first—it checks your PAN/Aadhaar/slips upfront and sends a direct brief to your Priority Counter.',
  },
];

function getPhaseGuidance(timelinePhase = '', activeModifiers = []) {
  const phase = timelinePhase.toLowerCase();
  let activeWindow = '11-20';
  let headline = 'Standard Lobby Triage & Digital Deflection';
  let instructions = [
    'Greet walk-ins and screen routine passbook/balance requests toward Self-Service Kiosks.',
    'Check Priority and Senior guests first and route them via the RAG Kiosk.',
  ];

  if (phase.includes('salary') || phase.includes('1-5')) {
    activeWindow = '1-5';
    headline = 'Days 1–5 Salary & Pension Surge Playbook';
    instructions = [
      'Actively divert mobile-savvy balance, mini-statement, and passbook visitors away from Teller C-1.',
      'Flag Senior Citizen pension guests early so they receive Priority Fast-Track SLA (≤ 10 mins).',
    ];
  } else if (phase.includes('emi') || phase.includes('6-10')) {
    activeWindow = '6-10';
    headline = 'Days 6–10 EMI, Rent & Bill Cycle Playbook';
    instructions = [
      'Keep CSO queue clear by deflecting routine cheque-book and tax-certificate requests to the Mobile App.',
      'Ensure EMI dispute visitors have Loan ID and SMS bounce alerts ready before reaching Counter 2.',
    ];
  } else if (phase.includes('mid-month') || phase.includes('11-20')) {
    activeWindow = '11-20';
    headline = 'Days 11–20 Mid-Month Advisory Wave Playbook';
    instructions = [
      'Direct Loan applicants to the RAG Kiosk first so PAN, Aadhaar, and 6-month salary slips are pre-checked.',
      'Buffer Loan Desk wait times during Lunch-Hour Stagger by routing routine queries to self-service.',
    ];
  } else if (phase.includes('sme') || phase.includes('21-25')) {
    activeWindow = '21-25';
    headline = 'Days 21–25 SME & Commercial Pre-Closing Playbook';
    instructions = [
      'Pre-verify GST certificates and dual-authorization letters for Corporate/SME visitors heading to RM C-4.',
      'Deflect all retail passbook and UPI requests away from physical desks.',
    ];
  } else if (phase.includes('month-end') || phase.includes('26-31')) {
    activeWindow = '26-31';
    headline = 'Days 26–31 Month-End Closing & Target Rush Playbook';
    instructions = [
      'Enforce strict digital deflection: zero physical counter tokens for balance, mini-statement, or PIN resets.',
      'Guide commercial deposit guests to keep PAN & challans ready for rapid counter turnaround.',
    ];
  }

  return { activeWindow, headline, instructions, modifiers: activeModifiers };
}

export default function EmployeeHUD({ state, onStateUpdate }) {
  const roster = state?.staff_roster || [];
  const counters = state?.counters || [];
  const tokens = state?.tokens || [];

  const [selectedStaffId, setSelectedStaffId] = useState(roster[0]?.staff_id || 'EMP-01');
  const [busyId, setBusyId] = useState(null);
  const [activeScriptId, setActiveScriptId] = useState(LOBBY_DEFLECTION_SCRIPTS[0].id);
  const [copiedId, setCopiedId] = useState(null);
  const [copyToast, setCopyToast] = useState('');

  const staffMember = roster.find((s) => s.staff_id === selectedStaffId) || roster[0];
  const assignedCounterObj = counters.find((c) => c.id === staffMember?.assigned_counter);

  const homeCounter = staffMember ? DEFAULT_HOME_COUNTER[staffMember.staff_id] : null;
  const roleChanged = Boolean(staffMember && staffMember.current_role !== staffMember.primary_role);
  const counterShifted = Boolean(
    staffMember && homeCounter && staffMember.assigned_counter !== homeCounter
  );
  const isReassigned = roleChanged || counterShifted;

  const assignedTokens = useMemo(() => {
    const filtered = tokens.filter(
      (t) => t.status !== 'Completed' && t.assigned_counter === staffMember?.assigned_counter
    );
    return [...filtered].sort((a, b) => {
      const segA = SEGMENT_PRIORITY_ORDER[a.segment] ?? 2;
      const segB = SEGMENT_PRIORITY_ORDER[b.segment] ?? 2;
      if (segA !== segB) return segA - segB;
      if (a.status === 'In Service' && b.status !== 'In Service') return -1;
      if (b.status === 'In Service' && a.status !== 'In Service') return 1;
      return (b.wait_mins || 0) - (a.wait_mins || 0);
    });
  }, [tokens, staffMember?.assigned_counter]);

  const completedTokens = useMemo(
    () =>
      tokens.filter(
        (t) => t.status === 'Completed' && t.assigned_counter === staffMember?.assigned_counter
      ),
    [tokens, staffMember?.assigned_counter]
  );

  const overloadedCounters = useMemo(
    () =>
      [...counters].sort((a, b) => {
        const rank = { Overloaded: 0, Busy: 1, Normal: 2 };
        const diff = (rank[a.status] ?? 2) - (rank[b.status] ?? 2);
        return diff !== 0 ? diff : (b.queue_count || 0) - (a.queue_count || 0);
      }),
    [counters]
  );

  const handleComplete = async (tokenId) => {
    setBusyId(tokenId);
    try {
      const updated = await completeToken({ token_id: tokenId });
      if (onStateUpdate && updated) onStateUpdate(updated);
    } finally {
      setBusyId(null);
    }
  };

  const triggerCopy = async (scriptObj) => {
    setCopiedId(scriptObj.id);
    setCopyToast(`Copied script: ${scriptObj.visitorNeed}`);
    if (navigator?.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(scriptObj.script);
      } catch {
        // Ignore clipboard errors in non-HTTPS or restricted contexts
      }
    }
    setTimeout(() => {
      setCopiedId((prev) => (prev === scriptObj.id ? null : prev));
    }, 2000);
    setTimeout(() => {
      setCopyToast((prev) =>
        prev === `Copied script: ${scriptObj.visitorNeed}` ? '' : prev
      );
    }, 2400);
  };

  const handleUseScript = async (scriptObj) => {
    setActiveScriptId(scriptObj.id);
    await triggerCopy(scriptObj);
  };

  const currentRoleMeta = ROLE_META[staffMember?.current_role] || ROLE_META.CSO;
  const RoleIcon = currentRoleMeta.icon;
  const isFloorGreeter = staffMember?.current_role === 'Floor Greeter';
  const phaseGuidance = getPhaseGuidance(state?.timeline_phase, state?.active_modifiers || []);
  const activeScript =
    LOBBY_DEFLECTION_SCRIPTS.find((s) => s.id === activeScriptId) || LOBBY_DEFLECTION_SCRIPTS[0];

  return (
    <div className="space-y-6 relative">
      {/* Copy Toast */}
      {copyToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold shadow-lg border border-emerald-500/40"
        >
          <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{copyToast}</span>
        </div>
      )}

      {/* Staff & Role Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Synchronized Employee HUD · {state?.timeline_phase}
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              Select Staff Workstation
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(state?.active_modifiers || []).map((mod) => (
              <span
                key={mod}
                className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200"
              >
                {mod}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {roster.map((member) => {
            const memberCounter = counters.find((c) => c.id === member.assigned_counter);
            const memberMeta = ROLE_META[member.current_role] || ROLE_META.CSO;
            const MemberIcon = memberMeta.icon;
            const selected = member.staff_id === staffMember?.staff_id;
            const shifted =
              member.current_role !== member.primary_role ||
              (DEFAULT_HOME_COUNTER[member.staff_id] &&
                member.assigned_counter !== DEFAULT_HOME_COUNTER[member.staff_id]);
            const statusDotClass =
              memberCounter?.status === 'Overloaded'
                ? 'bg-rose-500'
                : memberCounter?.status === 'Busy'
                ? 'bg-amber-500'
                : 'bg-emerald-500';

            return (
              <button
                key={member.staff_id}
                type="button"
                onClick={() => setSelectedStaffId(member.staff_id)}
                className={`text-left rounded-xl border px-3.5 py-3 transition relative ${
                  selected
                    ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 truncate">{member.name}</span>
                  <MemberIcon className={`h-4 w-4 shrink-0 ${memberMeta.accent}`} />
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${memberMeta.badge}`}
                  >
                    {member.current_role}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {member.assigned_counter}
                  </span>
                  {shifted && (
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-white animate-pulse">
                      SHIFTED
                    </span>
                  )}
                </div>

                {memberCounter && (
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className={`h-2 w-2 rounded-full ${statusDotClass}`} />
                      {memberCounter.queue_count} in queue
                    </span>
                    <span className="font-semibold text-slate-500">{memberCounter.status}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Manager Reassignment Alert Banner */}
      {isReassigned && staffMember && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 p-4 sm:p-5 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm animate-pulse">
              <BellRing className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-amber-600 text-white">
                  Live Manager Reassignment Sync
                </span>
                <span className="text-xs font-semibold text-amber-900">
                  {state?.branch_info?.current_time || 'Now'}
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                {staffMember.name} shifted to {staffMember.assigned_counter} to clear live branch bottleneck
              </p>
              <p className="text-xs text-amber-900/90 mt-0.5">
                Branch Manager approved cross-skilled load balancing during{' '}
                <strong>{state?.timeline_phase}</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white border border-amber-300 rounded-xl px-3.5 py-2 text-xs font-bold text-amber-900 shrink-0">
            <span>{staffMember.primary_role}</span>
            <ArrowRight className="h-4 w-4 text-amber-600" />
            <span className="text-indigo-700">
              {staffMember.current_role} ({staffMember.assigned_counter})
            </span>
          </div>
        </div>
      )}

      {/* Active Role Workspace Summary Bar + Compact KPI Strip */}
      {staffMember && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <RoleIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">{staffMember.name}</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${currentRoleMeta.badge}`}>
                  {staffMember.current_role}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {assignedCounterObj?.name || staffMember.assigned_counter} ({staffMember.assigned_counter})
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{currentRoleMeta.sopFocus}</p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] font-semibold text-slate-500">Cross-Skills:</span>
                {(staffMember.skills || []).map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {assignedCounterObj && (
            <div className="grid grid-cols-3 gap-2.5 shrink-0">
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-base font-bold leading-tight text-slate-900">
                    {assignedCounterObj.queue_count}
                  </div>
                  <div className="text-[11px] text-slate-500">Counter Queue</div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-base font-bold leading-tight text-slate-900">
                    {assignedCounterObj.avg_wait_mins}m
                  </div>
                  <div className="text-[11px] text-slate-500">Avg Wait</div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                      COUNTER_STATUS_STYLES[assignedCounterObj.status] || COUNTER_STATUS_STYLES.Normal
                    }`}
                  >
                    {assignedCounterObj.status}
                  </span>
                  <div className="text-[11px] text-slate-500 mt-0.5">Load Status</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Special Floor Greeter Mode */}
      {isFloorGreeter && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Floor-Map Counter Congestion Radar & Phase Guidance */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  Live Counter Congestion Radar
                </h3>
                <span className="text-xs font-semibold text-slate-500">
                  {counters.filter((c) => c.status === 'Overloaded').length} Overloaded
                </span>
              </div>

              {/* Floor-map style grid of counter cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {overloadedCounters.map((counter) => {
                  const CounterIcon = (ROLE_META[counter.role] || ROLE_META.CSO).icon;
                  const isOverloaded = counter.status === 'Overloaded';
                  const isBusy = counter.status === 'Busy';
                  const loadPct = Math.min(100, Math.round(((counter.queue_count || 0) / 10) * 100));

                  const cardBorderClass = isOverloaded
                    ? 'border-rose-400 bg-rose-50/70 ring-1 ring-rose-300'
                    : isBusy
                    ? 'border-amber-300 bg-amber-50/70'
                    : 'border-emerald-300 bg-emerald-50/50';

                  const barColorClass = isOverloaded
                    ? 'bg-rose-500'
                    : isBusy
                    ? 'bg-amber-500'
                    : 'bg-emerald-500';

                  const personColorClass = isOverloaded
                    ? 'text-rose-600'
                    : isBusy
                    ? 'text-amber-600'
                    : 'text-emerald-600';

                  return (
                    <div
                      key={counter.id}
                      className={`rounded-2xl border-2 p-3.5 space-y-2.5 transition ${cardBorderClass} ${
                        isOverloaded ? 'animate-pulse' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="h-8 w-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                            <CounterIcon className="h-4 w-4 text-slate-700" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {counter.name} · {counter.role}
                            </div>
                            <div className="text-[11px] text-slate-600 truncate">
                              {counter.staff_name} · {counter.queue_count} waiting · {counter.avg_wait_mins}m wait
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                            COUNTER_STATUS_STYLES[counter.status] || COUNTER_STATUS_STYLES.Normal
                          }`}
                        >
                          {counter.status}
                        </span>
                      </div>

                      {/* Row of person icons equal to queue_count */}
                      <div className="flex flex-wrap items-center gap-1 min-h-[18px]">
                        {Array.from({ length: counter.queue_count || 0 }).map((_, idx) => (
                          <User key={idx} className={`h-3.5 w-3.5 ${personColorClass}`} />
                        ))}
                      </div>

                      {/* Load progress bar */}
                      <div className="w-full h-1.5 rounded-full bg-white/90 overflow-hidden border border-slate-200/70">
                        <div
                          className={`h-full rounded-full transition-all ${barColorClass}`}
                          style={{ width: `${Math.max(8, loadPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Timeline Phase Guidance with Day 1–5 Timeline Strip */}
            <div className="bg-gradient-to-br from-teal-900 to-slate-900 text-white rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
                <Compass className="h-4 w-4" />
                Active Timeline Phase Guidance
              </div>

              {/* Day 1–5 to 26–31 Timeline Strip */}
              <div className="grid grid-cols-5 gap-1.5">
                {TIMELINE_WINDOWS.map((win) => {
                  const isCurrent = phaseGuidance.activeWindow === win.id;
                  return (
                    <div
                      key={win.id}
                      className={`rounded-xl px-2 py-1.5 text-center border transition ${
                        isCurrent
                          ? 'bg-teal-500 text-slate-950 border-teal-300 font-extrabold shadow-sm'
                          : 'bg-white/5 text-slate-300 border-white/10'
                      }`}
                    >
                      <div className="text-[10px] leading-tight">{win.label}</div>
                      <div className="text-[9px] opacity-80 truncate">{win.tag}</div>
                    </div>
                  );
                })}
              </div>

              <h4 className="text-base font-bold">{phaseGuidance.headline}</h4>

              <ul className="space-y-2.5 text-xs text-slate-100">
                {phaseGuidance.instructions.map((tip, i) => {
                  const BulletIcon = i === 0 ? ArrowRightLeft : Crown;
                  return (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-white/10 border border-white/10 px-3 py-2.5"
                    >
                      <span className="h-6 w-6 rounded-lg bg-teal-500/25 text-teal-200 flex items-center justify-center shrink-0">
                        {i === 0 ? (
                          <BulletIcon className="h-3.5 w-3.5" />
                        ) : (
                          <Star className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="leading-relaxed pt-0.5">{tip}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right: Flow Diagram + 1-Click Lobby Deflection Scripts + Speech Bubble */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            {/* Compact Triage Flow Diagram */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-800 shadow-sm">
                  <User className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Visitor</span>
                </div>

                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />

                <div className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 text-white px-2.5 py-1.5 font-semibold shadow-sm">
                  <Megaphone className="h-3.5 w-3.5" />
                  <span>Floor Greeter</span>
                </div>

                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />

                <div className="flex flex-col sm:flex-row items-center gap-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 px-2.5 py-1.5 font-semibold text-emerald-900">
                    <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
                    <span>App/Kiosk/ATM</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                      {state?.kpis?.digital_deflected_count ?? 0} Deflected Today
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400">or</span>
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700">
                    <Building2 className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Counter</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <MonitorSmartphone className="h-4 w-4 text-teal-600" />
                  1-Click Lobby Deflection Scripts
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Steer routine visitors toward the Self-Service Kiosk, Passbook Printer, or ATM before they enter overloaded queues.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                {state?.kpis?.digital_deflected_count ?? 0} Deflected Today
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LOBBY_DEFLECTION_SCRIPTS.map((item) => {
                const isActive = activeScriptId === item.id;
                const isCopied = copiedId === item.id;
                const ScriptIcon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleUseScript(item)}
                    className={`text-left rounded-2xl border p-4 transition flex flex-col justify-between gap-3 ${
                      isActive
                        ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20 shadow-sm'
                        : 'border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-teal-600 text-white shadow-sm'
                            : 'bg-white border border-slate-200 text-teal-700'
                        }`}
                      >
                        <ScriptIcon className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-xs font-bold text-slate-900 leading-snug">
                          {item.visitorNeed}
                        </div>
                        <div className="text-[11px] font-medium text-teal-700">
                          Target: {item.targetChannel}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <Clock className="h-3 w-3" /> {item.savesMins}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 pt-1 border-t border-slate-200/70">
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Script Active & Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Use Deflection Script</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Speech-Bubble Component for Selected Spoken Script */}
            <div className="relative rounded-2xl border-2 border-teal-300 bg-teal-50/75 p-4 space-y-2.5 shadow-sm">
              {/* Speech bubble tail */}
              <div
                className="hidden sm:block absolute -top-2 left-8 h-3.5 w-3.5 rotate-45 bg-teal-50 border-t-2 border-l-2 border-teal-300"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-900">
                  <MessageSquareQuote className="h-4 w-4 text-teal-700 shrink-0" />
                  Spoken Lobby Script · {activeScript.visitorNeed}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-teal-700">
                    {activeScript.targetChannel}
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerCopy(activeScript)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold transition"
                  >
                    {copiedId === activeScript.id ? (
                      <>
                        <Check className="h-3 w-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed font-medium bg-white/90 rounded-xl border border-teal-200 px-3.5 py-3">
                “{activeScript.script}”
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Incoming Counter Queue & RAG Staff Briefs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-indigo-600" />
              Incoming Queue for {staffMember?.assigned_counter} ({assignedTokens.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Priority and Senior Citizen guests are automatically sorted to the top of your queue.
            </p>
          </div>
          {completedTokens.length > 0 && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              {completedTokens.length} Completed This Session
            </span>
          )}
        </div>

        {assignedTokens.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-2.5">
            <div className="h-14 w-14 rounded-full bg-slate-200/75 border border-slate-300/60 flex items-center justify-center mx-auto">
              <Users className="h-6 w-6 text-slate-500" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              No active tokens waiting at {staffMember?.assigned_counter}
            </p>
            <p className="text-xs text-slate-500">
              {isFloorGreeter
                ? 'Floor Greeter monitors lobby congestion and deflects routine footfall via scripts above.'
                : 'New Smart Priority Tokens from /kiosk or cross-counter transfers appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {assignedTokens.map((tok, index) => {
              const isFastTrack = tok.segment === 'Priority' || tok.segment === 'Senior';
              const slaWarning = (tok.wait_mins || 0) >= (isFastTrack ? 10 : 15);
              return (
                <div
                  key={tok.token_id}
                  className={`rounded-2xl border p-4 sm:p-5 transition flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${
                    isFastTrack
                      ? 'border-amber-300 bg-amber-50/35 shadow-sm'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {index === 0 && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-indigo-600 text-white">
                            Next Up
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-sm font-extrabold text-indigo-700">
                          {tok.token_id}
                        </span>
                        <span className="text-base font-bold text-slate-900">{tok.guest_name}</span>

                        {tok.segment === 'Senior' ? (
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                            <Award className="h-3.5 w-3.5" /> Senior Fast-Track
                          </span>
                        ) : tok.segment === 'Priority' ? (
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold">
                            <Crown className="h-3.5 w-3.5" /> Priority Fast-Track
                          </span>
                        ) : (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                            Retail
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs font-semibold">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            tok.status === 'In Service'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {tok.status}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 ${
                            slaWarning ? 'text-rose-600' : 'text-slate-600'
                          }`}
                        >
                          {slaWarning ? (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          Waiting {tok.wait_mins}m {slaWarning ? '· SLA Risk' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="text-sm font-semibold text-slate-800">{tok.intent}</div>

                    {/* Dedicated RAG Pre-Read Box */}
                    <div className="rounded-xl border border-indigo-200 border-l-4 border-l-indigo-600 bg-indigo-50/75 p-3.5 flex items-start gap-2.5">
                      <FileText className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-800 leading-relaxed">
                        <span className="font-bold uppercase tracking-wider text-indigo-800 text-[11px] block mb-0.5">
                          RAG Staff Pre-Brief (Verified Upfront)
                        </span>
                        {tok.rag_staff_brief}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === tok.token_id}
                    onClick={() => handleComplete(tok.token_id)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 shrink-0 shadow-sm transition disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {busyId === tok.token_id ? 'Completing...' : 'Complete Service'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
