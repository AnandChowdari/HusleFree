import React, { useState } from 'react';
import { ArrowRightLeft, Clock, UserCheck, Users, X } from 'lucide-react';
import { COUNTER_STATUS_STYLES, STAFF_ROLES } from './constants';

const FILTERS = [
  { id: 'All', label: 'All Desks' },
  { id: 'Overloaded', label: 'Needs Help' },
  { id: 'Busy', label: 'Busy' },
  { id: 'Normal', label: 'Smooth' },
];

export default function CounterHeatmap({
  counters = [],
  staffRoster = [],
  busy,
  onManualReassign,
}) {
  const [editingCounterId, setEditingCounterId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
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

  const closeEditor = (counterId) => {
    setEditingCounterId(null);
    setDrafts((prev) => {
      if (!prev[counterId]) return prev;
      const next = { ...prev };
      delete next[counterId];
      return next;
    });
  };

  const statusCounts = {
    All: counters.length,
    Overloaded: counters.filter((c) => c.status === 'Overloaded').length,
    Busy: counters.filter((c) => c.status === 'Busy').length,
    Normal: counters.filter((c) => c.status === 'Normal').length,
  };

  const visibleCounters =
    statusFilter === 'All'
      ? counters
      : counters.filter((c) => c.status === statusFilter);

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Step 2 · Live Desks &amp; Staff
          </h3>
          <p className="text-xs text-slate-500">
            See wait times at each desk. Click <span className="font-semibold text-slate-700">Reassign</span> to move a staff member manually.
          </p>
        </div>

        {/* Simple Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => {
            const count = statusCounts[f.id] ?? 0;
            const isActive = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition border ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {visibleCounters.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
          No counters currently match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleCounters.map((counter) => {
            const style = COUNTER_STATUS_STYLES[counter.status] || COUNTER_STATUS_STYLES.Normal;
            const isEditing = editingCounterId === counter.id;
            const draft = drafts[counter.id] || {};
            const selectedStaffId = draft.staff_id ?? counter.staff_id ?? '';
            const selectedRole = draft.new_role ?? counter.role ?? STAFF_ROLES[0];
            const selectedStaffObj = staffRoster.find((s) => s.staff_id === selectedStaffId);
            const loadPct = Math.min(100, Math.max(8, Math.round((counter.avg_wait_mins / 25) * 100)));

            return (
              <div
                key={counter.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition ${style.card}`}
              >
                <div className="space-y-3">
                  {/* Counter Title & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900">{counter.name}</h4>
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {counter.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        <span className="font-semibold text-slate-800">{counter.staff_name}</span>
                        {' · '}
                        <span>{counter.role}</span>
                      </p>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${style.badge}`}>
                      {style.friendlyStatus}
                    </span>
                  </div>

                  {/* Queue & Wait Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        <Users className="h-3.5 w-3.5 text-slate-500" />
                        {counter.queue_count} waiting
                      </span>
                      <span className={`inline-flex items-center gap-1 font-bold ${style.waitText}`}>
                        <Clock className="h-3.5 w-3.5" />
                        {counter.avg_wait_mins} min wait
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                        style={{ width: `${loadPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Clean Collapsible Reassignment Panel */}
                <div className="pt-2.5 border-t border-slate-200/80">
                  {!isEditing ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setEditingCounterId(counter.id)}
                      className="w-full py-1.5 px-3 rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-700 text-xs font-semibold transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      <span>Reassign Staff</span>
                    </button>
                  ) : (
                    <div className="space-y-2.5 bg-white/95 rounded-lg border border-indigo-200 p-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-900">
                          <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
                          Move staff to {counter.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => closeEditor(counter.id)}
                          aria-label="Cancel reassignment"
                          className="p-0.5 rounded text-slate-400 hover:text-slate-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <label className="block">
                          <span className="block text-[11px] font-medium text-slate-600 mb-1">
                            Staff Member
                          </span>
                          <select
                            aria-label={`Select staff for ${counter.name}`}
                            value={selectedStaffId}
                            disabled={busy}
                            onChange={(e) => updateDraft(counter.id, 'staff_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                          >
                            {staffRoster.map((staff) => (
                              <option key={staff.staff_id} value={staff.staff_id}>
                                {staff.name} (now {staff.current_role})
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block">
                          <span className="block text-[11px] font-medium text-slate-600 mb-1">
                            New Role at {counter.name}
                          </span>
                          <select
                            aria-label={`Select role for ${counter.name}`}
                            value={selectedRole}
                            disabled={busy}
                            onChange={(e) => updateDraft(counter.id, 'new_role', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                          >
                            {STAFF_ROLES.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>
                        </label>

                        {selectedStaffObj?.skills?.length > 0 && (
                          <p className="text-[11px] text-slate-500">
                            Trained in: <span className="font-medium text-slate-700">{selectedStaffObj.skills.join(', ')}</span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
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
                            closeEditor(counter.id);
                          }}
                          className="flex-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
                        >
                          Save Move
                        </button>
                        <button
                          type="button"
                          onClick={() => closeEditor(counter.id)}
                          className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-medium transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
