import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
} from 'lucide-react';
import { SCENARIOS, getScenarioForDayOfMonth } from './constants';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const LOAD_DOT = {
  peak: 'bg-rose-500',
  busy: 'bg-amber-500',
  normal: 'bg-emerald-500',
};

function isSameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function ScenarioSimulatorBar({
  timelinePhase,
  activeModifiers = [],
  branchInfo,
  counters = [],
  kpis = {},
  selectedDate,
  activeScenarioId,
  busy,
  onSelectDate,
}) {
  const today = useMemo(() => new Date(), []);

  const matchedScenario =
    SCENARIOS.find((sc) => timelinePhase?.includes(sc.phaseMatch)) ||
    SCENARIOS.find((sc) => sc.id === activeScenarioId) ||
    SCENARIOS[1];

  const effectiveSelectedDate = useMemo(() => {
    if (selectedDate) return selectedDate;
    return new Date(today.getFullYear(), today.getMonth(), matchedScenario.defaultDay || 1);
  }, [selectedDate, today, matchedScenario]);

  const [viewMonth, setViewMonth] = useState(
    () => new Date(effectiveSelectedDate.getFullYear(), effectiveSelectedDate.getMonth(), 1),
  );

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const selectedDateLabel = effectiveSelectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const overloadedCount = counters.filter((c) => c.status === 'Overloaded').length;
  const busyCount = counters.filter((c) => c.status === 'Busy').length;
  const slaBreaches = kpis.sla_breach_count ?? overloadedCount;

  const health =
    overloadedCount > 0 || slaBreaches > 0
      ? {
          tone: 'bg-rose-50 border-rose-200 text-rose-900',
          badge: 'bg-rose-600 text-white',
          icon: AlertTriangle,
          title: `Action Needed (${overloadedCount || slaBreaches} overloaded)`,
        }
      : busyCount > 0
        ? {
            tone: 'bg-amber-50 border-amber-200 text-amber-900',
            badge: 'bg-amber-500 text-white',
            icon: Clock,
            title: `Busy Floor (${busyCount} busy)`,
          }
        : {
            tone: 'bg-emerald-50 border-emerald-200 text-emerald-900',
            badge: 'bg-emerald-600 text-white',
            icon: CheckCircle2,
            title: 'Balanced Operations',
          };

  const HealthIcon = health.icon;

  const handleMonthStep = (delta) => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const handleDayClick = (day) => {
    const picked = new Date(year, month, day);
    const scenario = getScenarioForDayOfMonth(day);
    onSelectDate(picked, scenario.id);
  };

  const handleTodayClick = () => {
    const nowMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    setViewMonth(nowMonth);
    const scenario = getScenarioForDayOfMonth(today.getDate());
    onSelectDate(today, scenario.id);
  };

  return (
    <aside className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3.5 h-full">
      {/* Compact Header */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <CalendarDays className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 leading-tight">
                Forecast Calendar
              </h2>
              <p className="text-[11px] text-slate-500">Pick a day to predict</p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleTodayClick}
            className="px-2 py-1 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold transition disabled:opacity-50"
          >
            Today
          </button>
        </div>

        {/* Selected Date Health Pill */}
        <div className={`rounded-xl border px-3 py-2 flex items-center gap-2 ${health.tone}`}>
          <span className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 ${health.badge}`}>
            <HealthIcon className="h-3 w-3" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{health.title}</p>
            <p className="text-[11px] opacity-80 truncate">
              {selectedDateLabel} · {branchInfo?.current_time || '11:30 AM'}
            </p>
          </div>
        </div>
      </div>

      {/* Small Compact Calendar Grid */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleMonthStep(-1)}
            aria-label="Previous month"
            className="p-1 rounded-md hover:bg-white text-slate-600 transition"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="text-xs font-bold text-slate-900">{monthLabel}</span>
          <button
            type="button"
            onClick={() => handleMonthStep(1)}
            aria-label="Next month"
            className="p-1 rounded-md hover:bg-white text-slate-600 transition"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center">
          {WEEKDAYS.map((wd, i) => (
            <div key={`${wd}-${i}`} className="text-[10px] font-semibold text-slate-400 py-0.5">
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: firstWeekday }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-7" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const cellDate = new Date(year, month, day);
            const scenario = getScenarioForDayOfMonth(day);
            const isSelected = isSameDay(cellDate, effectiveSelectedDate);
            const isTodayCell = isSameDay(cellDate, today);

            return (
              <button
                key={day}
                type="button"
                disabled={busy}
                onClick={() => handleDayClick(day)}
                title={`${monthLabel.split(' ')[0]} ${day} · ${scenario.shortLabel}`}
                className={`h-7 rounded-md flex flex-col items-center justify-center text-[11px] font-semibold transition ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : isTodayCell
                      ? 'bg-indigo-50 text-indigo-800 border border-indigo-300 hover:bg-indigo-100'
                      : 'text-slate-700 hover:bg-white'
                } disabled:opacity-50`}
              >
                <span className="leading-none">{day}</span>
                <span
                  className={`mt-0.5 h-1 w-1 rounded-full ${
                    isSelected ? 'bg-white' : LOAD_DOT[scenario.loadTier] || 'bg-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="pt-1.5 border-t border-slate-200/70 flex items-center justify-center gap-3 text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            Peak
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Busy
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Steady
          </span>
        </div>
      </div>

      {/* Concise Selected Cycle Info */}
      <div className="space-y-1.5 pt-0.5">
        <p className="text-xs font-bold text-slate-900 leading-snug">
          {timelinePhase || matchedScenario.label}
        </p>
        <p className="text-[11px] text-slate-500 leading-snug">
          {matchedScenario.summary}
        </p>
        {activeModifiers.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {activeModifiers.map((mod) => (
              <span
                key={mod}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200"
              >
                <Flame className="h-2.5 w-2.5 text-rose-600" />
                {mod}
              </span>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
