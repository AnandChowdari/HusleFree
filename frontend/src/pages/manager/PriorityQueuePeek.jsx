import React from 'react';
import { Award, Clock, ShieldAlert } from 'lucide-react';

const SEGMENT_STYLE = {
  Senior: 'bg-amber-100 text-amber-900 border-amber-300',
  Priority: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  Retail: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function PriorityQueuePeek({ tokens = [] }) {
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

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
            <Award className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Priority &amp; Senior SLA Queue Peek
            </h3>
            <p className="text-xs text-slate-500">
              Waiting Senior &amp; Priority guests monitored for fast-track SLA compliance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full font-semibold bg-amber-100 text-amber-900">
            {priorityWaiting.length} Priority/Senior Waiting
          </span>
          {retailWaitingCount > 0 && (
            <span className="px-2.5 py-1 rounded-full font-medium bg-slate-100 text-slate-600">
              +{retailWaitingCount} Retail Waiting
            </span>
          )}
        </div>
      </div>

      {priorityWaiting.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center text-xs text-slate-500">
          No waiting Senior or Priority tokens at the moment.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-3">Token</th>
                <th className="py-2 pr-3">Guest &amp; Brief</th>
                <th className="py-2 pr-3">Segment</th>
                <th className="py-2 pr-3">Counter</th>
                <th className="py-2 text-right">Wait</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {priorityWaiting.map((token) => {
                const isSlaRisk = (token.wait_mins ?? 0) >= 15;
                const isElevated = (token.wait_mins ?? 0) >= 10 && !isSlaRisk;
                return (
                  <tr key={token.token_id} className="hover:bg-slate-50/80 transition">
                    <td className="py-2.5 pr-3 font-bold text-slate-900 whitespace-nowrap">
                      {token.token_id}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-900">
                        {token.guest_name}{' '}
                        <span className="font-normal text-slate-500">· {token.intent}</span>
                      </div>
                      {token.rag_staff_brief && (
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {token.rag_staff_brief}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          SEGMENT_STYLE[token.segment] || SEGMENT_STYLE.Retail
                        }`}
                      >
                        {token.segment}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-700 whitespace-nowrap">
                      {token.assigned_counter}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${
                          isSlaRisk
                            ? 'bg-rose-100 text-rose-800'
                            : isElevated
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isSlaRisk ? (
                          <ShieldAlert className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {token.wait_mins}m
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
