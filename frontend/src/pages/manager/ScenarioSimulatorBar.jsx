import React from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  SlidersHorizontal,
} from 'lucide-react';
import { SCENARIOS } from './constants';

export default function ScenarioSimulatorBar({
  timelinePhase,
  activeModifiers = [],
  branchInfo,
  counters = [],
  kpis = {},
  activeScenarioId,
  busy,
  onSelectScenario,
}) {
  const resolvedScenarioId =
    SCENARIOS.find((sc) => timelinePhase?.includes(sc.phaseMatch))?.id || activeScenarioId;

  const overloadedCount = counters.filter((c) => c.status === 'Overloaded').length;
  const busyCount = counters.filter((c) => c.status === 'Busy').length;
  const slaBreaches = kpis.sla_breach_count ?? overloadedCount;

  const health =
    overloadedCount > 0 || slaBreaches > 0
      ? {
          tone: 'bg-rose-50 border-rose-200 text-rose-900',
          badge: 'bg-rose-600 text-white',
          icon: AlertTriangle,
          title: `Action Needed: ${overloadedCount || slaBreaches} desk${(overloadedCount || slaBreaches) > 1 ? 's are' : ' is'} overloaded`,
          subtitle: 'Check the suggested fixes below to balance wait times.',
        }
      : busyCount > 0
        ? {
            tone: 'bg-amber-50 border-amber-200 text-amber-900',
            badge: 'bg-amber-500 text-white',
            icon: Clock,
            title: `Busy Floor: ${busyCount} desk${busyCount > 1 ? 's getting' : ' getting'} busy`,
            subtitle: 'Wait times are within the 15-minute goal, keep an eye on queues.',
          }
        : {
            tone: 'bg-emerald-50 border-emerald-200 text-emerald-900',
            badge: 'bg-emerald-600 text-white',
            icon: CheckCircle2,
            title: 'Running Smoothly: All desks are balanced',
            subtitle: 'Every counter is within the 15-minute wait goal.',
          };

  const HealthIcon = health.icon;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Status & Context Banner */}
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
              <CalendarDays className="h-3.5 w-3.5" />
              Today&apos;s Cycle
            </span>
            {branchInfo?.current_time && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                <Clock className="h-3 w-3 text-slate-500" />
                {branchInfo.current_time}
              </span>
            )}
            {activeModifiers.length > 0 ? (
              activeModifiers.map((mod) => (
                <span
                  key={mod}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                >
                  <Flame className="h-3 w-3 text-rose-600" />
                  Extra Crowd: {mod}
                </span>
              ))
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                Normal Traffic
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {timelinePhase || 'Live Branch Operations'}
          </h2>
        </div>

        {/* Plain-English Branch Health Callout */}
        <div className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 lg:max-w-md ${health.tone}`}>
          <span className={`mt-0.5 h-6 w-6 rounded-lg flex items-center justify-center shrink-0 ${health.badge}`}>
            <HealthIcon className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold leading-snug">{health.title}</p>
            <p className="text-xs opacity-85 leading-snug mt-0.5">{health.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Clearly Separated Scenario Simulator Bar */}
      <div className="bg-slate-50/90 border-t border-slate-200 px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 shrink-0">
          <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
          <span>Test a branch day:</span>
        </div>

        <div className="flex flex-wrap gap-1.5 sm:justify-end">
          {SCENARIOS.map((sc) => {
            const isActive = resolvedScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                disabled={busy}
                onClick={() => onSelectScenario(sc.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200 hover:border-indigo-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {sc.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
