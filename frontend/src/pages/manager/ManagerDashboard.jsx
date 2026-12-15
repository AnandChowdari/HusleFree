import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Sparkles, TrendingUp, Users } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { reassignStaff, simulateScenario } from '../../api/client';

const SCENARIOS = [
  { id: 'normal', label: 'Normal Day' },
  { id: 'salary_rush', label: 'Days 1-5: Salary Rush' },
  { id: 'emi_cycle', label: 'Days 6-10: EMI Cycle' },
  { id: 'mid_month', label: 'Days 11-20: Advisory' },
  { id: 'sme_cycle', label: 'Days 21-25: SME Pre-Close' },
  { id: 'month_end', label: 'Days 26-31: Month-End' },
];

export default function ManagerDashboard({ state, onStateUpdate }) {
  const [busy, setBusy] = useState(false);

  const handleScenario = async (scenario) => {
    setBusy(true);
    const updated = await simulateScenario(scenario);
    onStateUpdate(updated);
    setBusy(false);
  };

  const handleApproveRec = async (rec) => {
    setBusy(true);
    const updated = await reassignStaff({
      staff_id: rec.staff_id,
      new_role: rec.target_role,
      new_counter: rec.target_counter,
      rec_id: rec.rec_id,
    });
    onStateUpdate(updated);
    setBusy(false);
  };

  const statusColors = {
    Overloaded: 'border-rose-300 bg-rose-50 text-rose-900',
    Busy: 'border-amber-300 bg-amber-50 text-amber-900',
    Normal: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  };

  return (
    <div className="space-y-6">
      {/* Phase Banner + Scenario Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-sm">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Active Monthly Cycle
          </span>
          <h2 className="text-lg font-bold text-slate-900">{state.timeline_phase}</h2>
          <div className="flex flex-wrap gap-2 mt-1">
            {(state.active_modifiers || []).map((mod) => (
              <span key={mod} className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                {mod}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              disabled={busy}
              onClick={() => handleScenario(sc.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-700 transition disabled:opacity-50"
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <KpiCard label="Avg Wait" value={`${state.kpis.avg_wait_mins}m`} icon={Clock} />
        <KpiCard label="In Queue" value={state.kpis.total_in_queue} icon={Users} />
        <KpiCard label="Digital Deflected" value={state.kpis.digital_deflected_count} icon={Sparkles} />
        <KpiCard label="Active Staff" value={state.kpis.active_staff_count} icon={CheckCircle2} />
        <KpiCard label="SLA Breaches" value={state.kpis.sla_breach_count} icon={AlertTriangle} />
      </div>

      {/* Counter Heatmap & AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Live Counter Heatmap</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.counters.map((c) => (
              <div key={c.id} className={`rounded-xl border p-4 ${statusColors[c.status] || statusColors.Normal}`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{c.name} · {c.role}</span>
                  <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-white/70">{c.status}</span>
                </div>
                <p className="text-xs mt-1 opacity-80">Staff: {c.staff_name}</p>
                <div className="flex items-center justify-between mt-3 text-sm font-medium">
                  <span>{c.queue_count} waiting</span>
                  <span>{c.avg_wait_mins}m avg wait</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">AI Bottleneck Recommendations</h3>
          {state.recommendations.length === 0 ? (
            <p className="text-sm text-slate-500">All counters balanced. No active bottlenecks detected.</p>
          ) : (
            <div className="space-y-3">
              {state.recommendations.map((rec) => (
                <div key={rec.rec_id} className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2">
                  <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                    {rec.severity} Priority
                  </span>
                  <h4 className="text-sm font-semibold text-slate-900">{rec.title}</h4>
                  <p className="text-xs text-slate-600">{rec.reason}</p>
                  <button
                    disabled={busy}
                    onClick={() => handleApproveRec(rec)}
                    className="w-full mt-2 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                  >
                    Approve & Reassign Staff
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4-Hr Forecast */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900">4-Hour Footfall vs Capacity Forecast</h3>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={state.forecast_4hr}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time_slot" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="predicted_footfall" stroke="#4f46e5" fill="#c7d2fe" name="Predicted Footfall" />
              <Area type="monotone" dataKey="baseline_capacity" stroke="#10b981" fill="#a7f3d0" name="Branch Capacity" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, icon: Icon }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
        <span>{label}</span>
        <Icon className="h-4 w-4 text-indigo-600" />
      </div>
      <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}
