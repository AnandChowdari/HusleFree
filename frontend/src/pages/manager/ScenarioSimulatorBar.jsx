import React from 'react';
import { Activity, Clock, Flame, SlidersHorizontal, Zap } from 'lucide-react';
import { SCENARIOS } from './constants';

export default function ScenarioSimulatorBar({
  timelinePhase,
  activeModifiers = [],
  branchInfo,
  activeScenarioId,
  busy,
  onSelectScenario,
}) {
  const resolvedScenarioId =
    SCENARIOS.find((sc) => timelinePhase?.includes(sc.phaseMatch))?.id || activeScenarioId;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
              <Activity className="h-3.5 w-3.5" />
              Active Monthly Cycle
            </span>
            {branchInfo?.current_time && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                <Clock className="h-3 w-3 text-slate-500" />
                {branchInfo.current_time}
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {timelinePhase || 'Live Branch Operations'}
          </h2>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {activeModifiers.length > 0 ? (
              activeModifiers.map((mod) => (
                <span
                  key={mod}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500/15 to-rose-500/15 text-rose-800 border border-rose-300 shadow-xs"
                >
                  <Flame className="h-3.5 w-3.5 text-rose-600" />
                  {mod}
                </span>
              ))
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Zap className="h-3 w-3 text-emerald-600" />
                No Shock Multipliers Active
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
            <span>Scenario Simulator</span>
          </div>
          <div className="flex flex-wrap gap-1.5 lg:justify-end">
            {SCENARIOS.map((sc) => {
              const isActive = resolvedScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  disabled={busy}
                  onClick={() => onSelectScenario(sc.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm ring-2 ring-indigo-600/20'
                      : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200 hover:border-indigo-200'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
