import React from 'react';
import { ArrowRight, CheckCircle2, Sparkles, Zap } from 'lucide-react';
import { SEVERITY_ORDER } from './constants';

const SEVERITY_BADGE = {
  High: 'bg-rose-100 text-rose-800 border-rose-200',
  Medium: 'bg-amber-100 text-amber-800 border-amber-200',
  Low: 'bg-sky-100 text-sky-800 border-sky-200',
};

const ACTION_LABEL = {
  REASSIGN: 'Staff Reassignment',
  DEFLECT: 'Digital Deflection',
  APPROVAL_BLOCK: 'Approval Block',
};

export default function RecommendationCards({
  recommendations = [],
  staffRoster = [],
  busy,
  onApproveRec,
}) {
  const sorted = [...recommendations].sort(
    (a, b) => (SEVERITY_ORDER[a.severity] ?? 99) - (SEVERITY_ORDER[b.severity] ?? 99),
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              AI Bottleneck Alerts
            </h3>
            <p className="text-xs text-slate-500">Sorted by severity · 1-click deploy</p>
          </div>
        </div>
        {sorted.length > 0 && (
          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
            {sorted.length} Active
          </span>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="flex-1 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 p-6 flex flex-col items-center justify-center text-center gap-2">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <p className="text-sm font-semibold text-emerald-900">
            All Counters Balanced
          </p>
          <p className="text-xs text-emerald-700 max-w-xs">
            No active queue bottlenecks or SLA breach risks detected in the current cycle.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((rec) => {
            const staff = staffRoster.find((s) => s.staff_id === rec.staff_id);
            const sevClass = SEVERITY_BADGE[rec.severity] || SEVERITY_BADGE.Low;

            return (
              <div
                key={rec.rec_id}
                className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 p-4 space-y-2.5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${sevClass}`}
                  >
                    <Zap className="h-3 w-3" />
                    {rec.severity} Priority
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {ACTION_LABEL[rec.action_type] || rec.action_type}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {rec.title}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {rec.reason}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-indigo-800 bg-indigo-100/60 px-2.5 py-1.5 rounded-lg">
                  <span className="font-semibold">{staff?.name || rec.staff_id}</span>
                  <ArrowRight className="h-3 w-3 text-indigo-500" />
                  <span>{rec.target_role}</span>
                  <span className="text-indigo-400">·</span>
                  <span className="font-semibold">{rec.target_counter}</span>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onApproveRec(rec)}
                  className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Approve &amp; Reassign Staff</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
