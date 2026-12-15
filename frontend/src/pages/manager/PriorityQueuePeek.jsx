import React from 'react';
import { Award, Clock, ShieldAlert } from 'lucide-react';

const SEGMENT_STYLE = {
  Senior: 'bg-amber-100 text-amber-900 border-amber-300',
  Priority: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  Retail: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function PriorityQueuePeek({ tokens = [], counters = [] }) {
  const priorityWaiting = tokens
    .filter(
      (t) =>
        t.status === 'Waiting' &&
        (t.segment === 'Senior' || t.segment === 'Priority'),
    )
    .sort((a, b) => (b.wait_mins ?? 0) - (a.wait_mins ?? 0));

  const retailWaitingCount = tokens.filter(
    (t) => t.status === 'Waiting' && t.segment === 'Retail',
  ).length;

  const getCounterLabel = (counterId) => {
    const match = counters.find((c) => c.id === counterId);
    return match ? `${match.name} (${counterId})` : counterId;
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <Award className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Priority &amp; Senior Customers
            </h3>
            <p className="text-xs text-slate-500">
              Customers needing fast-track service right now.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="px-2.5 py-1 rounded-full font-semibold bg-amber-100 text-amber-900">
            {priorityWaiting.length} Waiting
          </span>
          {retailWaitingCount > 0 && (
            <span className="px-2.5 py-1 rounded-full font-medium bg-slate-100 text-slate-600">
              +{retailWaitingCount} Regular
            </span>
          )}
        </div>
      </div>

      {priorityWaiting.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
          No Senior or Priority customers are waiting right now.
        </div>
      ) : (
        <div className="space-y-2.5">
          {priorityWaiting.map((token) => {
            const waitMins = token.wait_mins ?? 0;
            const isSlaRisk = waitMins >= 15;
            const isElevated = waitMins >= 10 && !isSlaRisk;

            return (
              <div
                key={token.token_id}
                className={`rounded-xl border p-3.5 transition ${
                  isSlaRisk
                    ? 'border-rose-200 bg-rose-50/50'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                        {token.token_id}
                      </span>
                      <span className="font-bold text-sm text-slate-900">
                        {token.guest_name}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          SEGMENT_STYLE[token.segment] || SEGMENT_STYLE.Retail
                        }`}
                      >
                        {token.segment}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-slate-700 mt-1.5">
                      {token.intent} · <span className="text-slate-500">{getCounterLabel(token.assigned_counter)}</span>
                    </p>

                    {token.rag_staff_brief && (
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {token.rag_staff_brief}
                      </p>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                      isSlaRisk
                        ? 'bg-rose-100 text-rose-800'
                        : isElevated
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isSlaRisk ? (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {waitMins}m wait
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
