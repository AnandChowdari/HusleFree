import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Banknote,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  FileCheck2,
  Home,
  KeyRound,
  MapPin,
  Printer,
  QrCode,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TicketCheck,
  User,
  Zap,
} from 'lucide-react';
import { askKiosk } from '../../api/client';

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

function ScannableQRGraphic() {
  return (
    <div className="bg-white p-3.5 rounded-2xl border-2 border-emerald-200 shadow-sm inline-flex flex-col items-center gap-2">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
        <QrCode className="h-3.5 w-3.5" />
        <span>Instant App Launch</span>
      </div>
      <svg
        viewBox="0 0 19 19"
        className="w-28 h-28 text-slate-900"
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
      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
        <Smartphone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
        <span>Point phone camera here</span>
      </div>
    </div>
  );
}

export default function GuestKiosk({ state, onStateUpdate }) {
  const [guestName, setGuestName] = useState('Ananya Sharma');
  const [segment, setSegment] = useState('Retail');
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const deflectedCount = state?.kpis?.digital_deflected_count ?? 0;

  const handleAsk = async (textToSubmit) => {
    const q = (textToSubmit ?? query).trim();
    if (!q) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await askKiosk({
        query: q,
        guest_name: guestName.trim() || 'Walk-in Guest',
        segment,
      });
      setResponse(res);
      if (onStateUpdate) await onStateUpdate();
    } catch {
      setErrorMsg('Unable to reach kiosk assistant right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setQuery('');
    setResponse(null);
    setErrorMsg('');
  };

  const token = response?.token_assigned;
  const matchedCounter = token
    ? (state?.counters || []).find((c) => c.id === token.assigned_counter)
    : null;
  const activeSegmentMeta = SEGMENTS.find((s) => s.value === (token?.segment || segment)) || SEGMENTS[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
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
            <div className="text-xl font-bold leading-none text-white">{deflectedCount}</div>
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

      {/* Dual Outcome Result Cards */}
      {response && response.is_digital_eligible === true && (
        <div className="rounded-2xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-md space-y-5">
          <div className="flex items-start gap-3.5 border-b border-emerald-200/80 pb-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Smartphone className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white uppercase tracking-wide">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Zero Queue Needed!
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {response.redirect_channel}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1.5">
                Instant Self-Service Available
              </h3>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">{response.reply_text}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-8 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Complete in Under 60 Seconds
              </h4>
              <ol className="space-y-2.5">
                {(response.redirect_steps || []).map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 bg-white/90 border border-emerald-200/80 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 shadow-sm"
                  >
                    <span className="h-6 w-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="md:col-span-4 flex justify-center md:justify-end">
              <ScannableQRGraphic />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-emerald-200/70">
            <span className="text-xs text-emerald-800 font-medium flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              No physical counter token required · Zero branch wait time
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" /> New Request
            </button>
          </div>
        </div>
      )}

      {response && response.is_digital_eligible === false && token && (
        <div className="bg-white rounded-2xl border-2 border-indigo-300 shadow-lg overflow-hidden">
          {/* Printable Pass Top Header */}
          <div className="bg-indigo-600 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center">
                <TicketCheck className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                  Smart Priority Token Pass · {state?.branch_info?.branch_id || 'BR-04'}
                </div>
                <h3 className="text-lg font-bold leading-tight">
                  {token.guest_name} — {token.intent}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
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
                <Printer className="h-3.5 w-3.5" /> Print Pass
              </button>
            </div>
          </div>

          {/* Ticket Stub Key Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-dashed divide-slate-300 bg-slate-50/70 border-b border-dashed border-slate-300">
            <div className="p-5 text-center sm:text-left">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Token Number
              </div>
              <div className="text-4xl font-black tracking-tight text-indigo-700 mt-1">
                {token.token_id}
              </div>
              <div className="text-xs text-slate-500 mt-1">Status: {token.status}</div>
            </div>

            <div className="p-5 text-center sm:text-left">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                <MapPin className="h-3.5 w-3.5 text-indigo-500" /> Assigned Counter
              </div>
              <div className="mt-1 flex items-baseline justify-center sm:justify-start gap-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  {matchedCounter?.name || token.assigned_counter}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-xs font-bold">
                  {token.assigned_counter}
                </span>
              </div>
              <div className="text-xs font-medium text-indigo-700 mt-1">
                {matchedCounter?.role
                  ? `${matchedCounter.role} Desk`
                  : response.redirect_channel || 'Branch Desk'}
              </div>
            </div>

            <div className="p-5 text-center sm:text-left">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                <Clock className="h-3.5 w-3.5 text-indigo-500" /> Estimated Wait
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mt-1">
                ~{token.wait_mins} <span className="text-base font-semibold text-slate-500">mins</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {matchedCounter?.staff_name
                  ? `Officer: ${matchedCounter.staff_name}`
                  : 'Optimized live queue'}
              </div>
            </div>
          </div>

          {/* Counter Directions & Staff RAG Pre-Read Confirmation */}
          <div className="p-6 space-y-5">
            <p className="text-sm font-medium text-slate-800">{response.reply_text}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <ArrowRight className="h-3.5 w-3.5 text-indigo-600" /> Counter Directions & Checklist
                </h4>
                <ol className="space-y-2">
                  {(response.redirect_steps || []).map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    >
                      <span className="h-5 w-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <FileCheck2 className="h-4 w-4 text-emerald-600" />
                    Staff Pre-Brief Synced to {token.assigned_counter}
                  </div>
                  <p className="text-xs text-emerald-900/80 mt-1">
                    Your counter officer has already received your request summary & document checklist on their HUD—no need to repeat yourself!
                  </p>
                </div>
                <div className="bg-white border border-emerald-200 rounded-lg p-3 text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Synced RAG Brief: </span>
                  {token.rag_staff_brief}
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
                <RotateCcw className="h-3.5 w-3.5" /> Serve Next Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
