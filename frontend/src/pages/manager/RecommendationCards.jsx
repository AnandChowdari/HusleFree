import React from 'react';
import { ArrowRight, CheckCircle2, Sparkles, Zap } from 'lucide-react';
import { SEVERITY_ORDER } from './constants';

const SEVERITY_BADGE = {
  High: {
    cls: 'bg-rose-100 text-rose-800 border-rose-200',
    label: 'Urgent',
  },
  Medium: {
    cls: 'bg-amber-100 text-amber-800 border-amber-200',
    label: 'Recommended',
  },
  Low: {
    cls: 'bg-sky-100 text-sky-800 border-sky-200',
    label: 'Optional',
  },
};

const ACTION_LABEL = {
  REASSIGN: 'Move Staff',
  DEFLECT: 'Guide to Kiosk / App',
  APPROVAL_BLOCK: 'Fast Approval Window',
};

export default function RecommendationCards({
  recommendations = [],
  staffRoster = [],
  counters = [],
  busy,
  onApproveRec,
}) {
  const sorted = [...recommendations].sort(
    (a, b) => (SEVERITY_ORDER[a.severity] ?? 99) - (SEVERITY_ORDER[b.severity] ?? 99),
  );

  if (sorted.length === 0) {
    return (
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="h-8 w-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-emerald-950">
              No staffing changes needed right now
            </h3>
            <p className="text-xs text-emerald-800">
              All counters are balanced and wait times are under control.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-2xl border border-indigo-200 p-4 sm:p-5 shadow-sm space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Step 1 · Suggested Fixes
            </h3>
            <p className="text-xs text-slate-500">
              AI-recommended moves to clear bottlenecks in one click.
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
          {sorted.length} Action{sorted.length > 1 ? 's' : ''} Needed
        </span>
      </div>

      <div className={`grid grid-cols-1 ${sorted.length > 1 ? 'lg:grid-cols-2' : ''} gap-3`}>
        {sorted.map((rec) => {
          const staff = staffRoster.find((s) => s.staff_id === rec.staff_id);
          const targetCounterObj = counters.find((c) => c.id === rec.target_counter);
          const sev = SEVERITY_BADGE[rec.severity] || SEVERITY_BADGE.Low;

          return (
            <div
              key={rec.rec_id}
              className="rounded-xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${sev.cls}`}
                  >
                    <Zap className="h-3 w-3" />
                    {sev.label}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    {ACTION_LABEL[rec.action_type] || rec.action_type}
                  </span>
                </div>

                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  {rec.title}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {rec.reason}
                </p>

                <div className="inline-flex flex-wrap items-center gap-1.5 text-xs font-medium text-indigo-900 bg-indigo-100/70 px-3 py-1.5 rounded-lg">
                  <span className="font-semibold">
                    {staff?.name || rec.staff_id}
                  </span>
                  {staff?.current_role && (
                    <span className="text-indigo-700">({staff.current_role})</span>
                  )}
                  <ArrowRight className="h-3.5 w-3.5 text-indigo-500" />
                  <span className="font-semibold">{rec.target_role}</span>
                  <span>at</span>
                  <span className="font-semibold">
                    {targetCounterObj ? `${targetCounterObj.name} (${rec.target_counter})` : rec.target_counter}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => onApproveRec(rec)}
                className="sm:w-48 shrink-0 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Approve &amp; Move</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
