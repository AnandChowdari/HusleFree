import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { reassignStaff, simulateScenario } from '../../api/client';
import { SCENARIOS } from './constants';
import CounterHeatmap from './CounterHeatmap';
import FootfallForecastChart from './FootfallForecastChart';
import KpiStrip from './KpiStrip';
import PriorityQueuePeek from './PriorityQueuePeek';
import RecommendationCards from './RecommendationCards';
import ScenarioSimulatorBar from './ScenarioSimulatorBar';

export default function ManagerDashboard({ state, onStateUpdate }) {
  const [busy, setBusy] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState('salary_rush');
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
      const label = SCENARIOS.find((s) => s.id === scenarioId)?.label || scenarioId;
      showFeedback(`Simulated scenario: ${label}`);
    } catch (err) {
      showFeedback(`Scenario switch failed: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleApproveRec = async (rec) => {
    setBusy(true);
    try {
      const updated = await reassignStaff({
        staff_id: rec.staff_id,
        new_role: rec.target_role,
        new_counter: rec.target_counter,
        rec_id: rec.rec_id,
      });
      onStateUpdate(updated);
      showFeedback(
        `Approved ${rec.rec_id}: Reassigned ${rec.staff_id} as ${rec.target_role} at ${rec.target_counter}.`,
      );
    } catch (err) {
      showFeedback(`Reassignment failed: ${err?.message || 'Unknown error'}`, 'error');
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
        `Reassigned ${staffName} to ${counterName} (${new_counter}) as ${new_role}.`,
      );
    } catch (err) {
      showFeedback(`Manual reassignment failed: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. Scenario Simulator Bar */}
      <ScenarioSimulatorBar
        timelinePhase={state.timeline_phase}
        activeModifiers={state.active_modifiers}
        branchInfo={state.branch_info}
        activeScenarioId={activeScenarioId}
        busy={busy}
        onSelectScenario={handleScenario}
      />

      {/* Instant Action Confirmation Banner */}
      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium shadow-sm transition ${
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

      {/* 2. Live KPI Strip */}
      <KpiStrip kpis={state.kpis} />

      {/* 3 & 4. Live Counter Heatmap + AI Bottleneck Alert Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <CounterHeatmap
          counters={state.counters}
          staffRoster={state.staff_roster}
          busy={busy}
          onManualReassign={handleManualReassign}
        />
        <RecommendationCards
          recommendations={state.recommendations}
          staffRoster={state.staff_roster}
          busy={busy}
          onApproveRec={handleApproveRec}
        />
      </div>

      {/* 5 & 6. 4-Hour Forecast Chart + Priority & Senior SLA Queue Peek */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <FootfallForecastChart forecast={state.forecast_4hr} />
        </div>
        <div className="lg:col-span-5">
          <PriorityQueuePeek tokens={state.tokens} />
        </div>
      </div>
    </div>
  );
}
