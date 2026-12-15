import React, { useEffect, useState } from 'react';
import { CheckCircle2, LayoutGrid, ListChecks, TrendingUp, X } from 'lucide-react';
import { reassignStaff, simulateScenario } from '../../api/client';
import { SCENARIOS } from './constants';
import CounterHeatmap from './CounterHeatmap';
import FootfallForecastChart from './FootfallForecastChart';
import KpiStrip from './KpiStrip';
import PriorityQueuePeek from './PriorityQueuePeek';
import RecommendationCards from './RecommendationCards';
import ScenarioSimulatorBar from './ScenarioSimulatorBar';

const VIEW_MODES = [
  { id: 'all', label: 'Full Overview', icon: LayoutGrid },
  { id: 'operations', label: 'Actions & Desks', icon: ListChecks },
  { id: 'forecast', label: 'Forecast & Priority Guests', icon: TrendingUp },
];

export default function ManagerDashboard({ state, onStateUpdate }) {
  const [busy, setBusy] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState('salary_rush');
  const [viewMode, setViewMode] = useState('all');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const showFeedback = (message, tone = 'success') => {
    setFeedback({ message, tone });
  };

  const handleScenario = async (scenarioId) => {
    setBusy(true);
    try {
      const updated = await simulateScenario(scenarioId);
      setActiveScenarioId(scenarioId);
      onStateUpdate(updated);
      const label = SCENARIOS.find((s) => s.id === scenarioId)?.shortLabel || scenarioId;
      showFeedback(`Switched view to: ${label}`);
    } catch (err) {
      showFeedback(`Could not switch scenario: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleApproveRec = async (rec) => {
    setBusy(true);
    try {
      const staffName =
        state.staff_roster?.find((s) => s.staff_id === rec.staff_id)?.name || rec.staff_id;
      const counterName =
        state.counters?.find((c) => c.id === rec.target_counter)?.name || rec.target_counter;

      const updated = await reassignStaff({
        staff_id: rec.staff_id,
        new_role: rec.target_role,
        new_counter: rec.target_counter,
        rec_id: rec.rec_id,
      });
      onStateUpdate(updated);
      showFeedback(
        `Done: Moved ${staffName} to ${counterName} (${rec.target_counter}) as ${rec.target_role}.`,
      );
    } catch (err) {
      showFeedback(`Could not move staff: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleManualReassign = async ({
    staff_id,
    new_role,
    new_counter,
    counterName,
    staffName,
  }) => {
    setBusy(true);
    try {
      const updated = await reassignStaff({
        staff_id,
        new_role,
        new_counter,
        rec_id: null,
      });
      onStateUpdate(updated);
      showFeedback(
        `Done: Moved ${staffName} to ${counterName} (${new_counter}) as ${new_role}.`,
      );
    } catch (err) {
      showFeedback(`Manual move failed: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const showOperations = viewMode === 'all' || viewMode === 'operations';
  const showForecast = viewMode === 'all' || viewMode === 'forecast';

  return (
    <div className="space-y-5">
      {/* Top Status Banner + Scenario Switcher */}
      <ScenarioSimulatorBar
        timelinePhase={state.timeline_phase}
        activeModifiers={state.active_modifiers}
        branchInfo={state.branch_info}
        counters={state.counters}
        kpis={state.kpis}
        activeScenarioId={activeScenarioId}
        busy={busy}
        onSelectScenario={handleScenario}
      />

      {/* Instant Action Confirmation Banner */}
      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium shadow-xs transition ${
            feedback.tone === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${
                feedback.tone === 'error' ? 'text-rose-600' : 'text-emerald-600'
              }`}
            />
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg hover:bg-black/5 transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Key Numbers at a Glance */}
      <KpiStrip kpis={state.kpis} />

      {/* Simple Section View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="inline-flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          {VIEW_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 1 & Step 2: Suggested Fixes + Live Desks */}
      {showOperations && (
        <div className="space-y-5">
          <RecommendationCards
            recommendations={state.recommendations}
            staffRoster={state.staff_roster}
            counters={state.counters}
            busy={busy}
            onApproveRec={handleApproveRec}
          />

          <CounterHeatmap
            counters={state.counters}
            staffRoster={state.staff_roster}
            busy={busy}
            onManualReassign={handleManualReassign}
          />
        </div>
      )}

      {/* Step 3: Next 4 Hours Forecast + Priority Customers */}
      {showForecast && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            <FootfallForecastChart forecast={state.forecast_4hr} />
          </div>
          <div className="lg:col-span-5">
            <PriorityQueuePeek tokens={state.tokens} counters={state.counters} />
          </div>
        </div>
      )}
    </div>
  );
}
