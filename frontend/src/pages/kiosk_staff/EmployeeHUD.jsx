import React, { useState } from 'react';
import { BellRing, CheckCircle, FileText, UserCheck } from 'lucide-react';
import { completeToken } from '../../api/client';

export default function EmployeeHUD({ state, onStateUpdate }) {
  const [selectedStaffId, setSelectedStaffId] = useState(state.staff_roster[0]?.staff_id || 'EMP-01');
  const [busyId, setBusyId] = useState(null);

  const staffMember =
    state.staff_roster.find((s) => s.staff_id === selectedStaffId) || state.staff_roster[0];

  const isReassigned = staffMember && staffMember.current_role !== staffMember.primary_role;

  const assignedTokens = state.tokens.filter(
    (t) => t.status !== 'Completed' && t.assigned_counter === staffMember?.assigned_counter
  );

  const handleComplete = async (tokenId) => {
    setBusyId(tokenId);
    const updated = await completeToken({ token_id: tokenId });
    onStateUpdate(updated);
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Employee HUD · {state.timeline_phase}
          </span>
          <h2 className="text-xl font-bold text-slate-900">
            {staffMember?.name} — {staffMember?.current_role} ({staffMember?.assigned_counter})
          </h2>
        </div>

        <select
          value={selectedStaffId}
          onChange={(e) => setSelectedStaffId(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium bg-white"
        >
          {state.staff_roster.map((s) => (
            <option key={s.staff_id} value={s.staff_id}>
              {s.name} ({s.current_role} · {s.assigned_counter})
            </option>
          ))}
        </select>
      </div>

      {isReassigned && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-center gap-3 text-amber-900 shadow-sm">
          <BellRing className="h-5 w-5 text-amber-600 shrink-0" />
          <div className="text-sm">
            <strong>Manager Reassignment Alert:</strong> You have been reassigned from{' '}
            <strong>{staffMember.primary_role}</strong> to{' '}
            <strong>{staffMember.current_role}</strong> at{' '}
            <strong>{staffMember.assigned_counter}</strong> to clear live branch bottleneck.
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-indigo-600" />
            Incoming Counter Queue ({assignedTokens.length})
          </h3>
        </div>

        {assignedTokens.length === 0 ? (
          <p className="text-sm text-slate-500">
            No active tokens assigned to {staffMember?.assigned_counter} right now.
          </p>
        ) : (
          <div className="space-y-3">
            {assignedTokens.map((tok) => (
              <div
                key={tok.token_id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-indigo-600">{tok.token_id}</span>
                    <span className="text-sm font-semibold text-slate-900">{tok.guest_name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                      {tok.segment}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600">{tok.intent} · Waiting {tok.wait_mins}m</p>
                  <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 flex items-start gap-2 mt-1">
                    <FileText className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>RAG Staff Brief:</strong> {tok.rag_staff_brief}
                    </span>
                  </p>
                </div>

                <button
                  disabled={busyId === tok.token_id}
                  onClick={() => handleComplete(tok.token_id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 shrink-0 disabled:opacity-50"
                >
                  <CheckCircle className="h-4 w-4" />
                  Complete Service
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
