import React, { useState } from 'react';
import { ArrowRightLeft, Clock, UserCheck, Users } from 'lucide-react';
import { COUNTER_STATUS_STYLES, STAFF_ROLES } from './constants';

export default function CounterHeatmap({
  counters = [],
  staffRoster = [],
  busy,
  onManualReassign,
}) {
  // Track per-counter manual dropdown overrides so 4s polling doesn't clobber an open selection
  const [drafts, setDrafts] = useState({});

  const updateDraft = (counterId, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [counterId]: {
        ...(prev[counterId] || {}),
        [field]: value,
      },
    }));
  };

  const clearDraft = (counterId) => {
    setDrafts((prev) => {
      if (!prev[counterId]) return prev;
      const next = { ...prev };
      delete next[counterId];
      return next;
    });
  };

  return (
    <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Live Counter Heatmap &amp; Manual Reassignment
          </h3>
          <p className="text-xs text-slate-500">
            Real-time queue load by desk. Reassign any cross-skilled staff member directly below.
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Normal (&lt;10m)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Busy (10–14m)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            Overloaded (≥15m)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {counters.map((counter) => {
          const style = COUNTER_STATUS_STYLES[counter.status] || COUNTER_STATUS_STYLES.Normal;
          const draft = drafts[counter.id] || {};
          const selectedStaffId = draft.staff_id ?? counter.staff_id ?? '';
          const selectedRole = draft.new_role ?? counter.role ?? STAFF_ROLES[0];
          const selectedStaffObj = staffRoster.find((s) => s.staff_id === selectedStaffId);
          const loadPct = Math.min(100, Math.max(8, Math.round((counter.avg_wait_mins / 25) * 100)));
          const hasChanged =
            selectedStaffId !== counter.staff_id || selectedRole !== counter.role;

          return (
            <div
              key={counter.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition ${style.card}`}
            >
              {/* Top Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-slate-700 border border-black/10">
                        {counter.id}
                      </span>
                      <h4 className="font-bold text-sm">{counter.name}</h4>
                    </div>
                    <p className="text-xs font-medium opacity-80 mt-0.5">
                      Role: <span className="font-semibold">{counter.role}</span> · Staff:{' '}
                      <span className="font-semibold">{counter.staff_name}</span>
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${style.badge}`}>
                    {counter.status}
                  </span>
                </div>

                {/* Metrics & SLA Load Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 opacity-75" />
                      {counter.queue_count} waiting
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 opacity-75" />
                      {counter.avg_wait_mins}m avg wait
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/70 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                      style={{ width: `${loadPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Manual Staff / Role Reassignment Control */}
              <div className="pt-2.5 border-t border-black/10 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold opacity-80">
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="h-3 w-3" />
                    Manual Reassignment
                  </span>
                  {selectedStaffObj?.skills?.length > 0 && (
                    <span className="text-[10px] font-medium truncate max-w-[160px]" title={`Skills: ${selectedStaffObj.skills.join(', ')}`}>
                      Skills: {selectedStaffObj.skills.join(', ')}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
                  <select
                    aria-label={`Select staff for ${counter.name}`}
                    value={selectedStaffId}
                    disabled={busy}
                    onChange={(e) => updateDraft(counter.id, 'staff_id', e.target.value)}
                    className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                  >
                    {staffRoster.map((staff) => (
                      <option key={staff.staff_id} value={staff.staff_id}>
                        {staff.name} ({staff.current_role})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Select role for ${counter.name}`}
                    value={selectedRole}
                    disabled={busy}
                    onChange={(e) => updateDraft(counter.id, 'new_role', e.target.value)}
                    className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                  >
                    {STAFF_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={busy || !selectedStaffId}
                    onClick={async () => {
                      await onManualReassign({
                        staff_id: selectedStaffId,
                        new_role: selectedRole,
                        new_counter: counter.id,
                        counterName: counter.name,
                        staffName: selectedStaffObj?.name || selectedStaffId,
                      });
                      clearDraft(counter.id);
                    }}
                    className={`sm:col-span-3 inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                      hasChanged
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                        : 'bg-white/90 hover:bg-indigo-600 text-slate-800 hover:text-white border border-slate-300'
                    }`}
                  >
                    <ArrowRightLeft className="h-3 w-3" />
                    <span>Apply</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
