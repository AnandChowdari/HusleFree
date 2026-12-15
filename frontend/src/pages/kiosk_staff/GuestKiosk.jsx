import React, { useState } from 'react';
import { QrCode, Send, Smartphone, TicketCheck } from 'lucide-react';
import { askKiosk } from '../../api/client';

const QUICK_CHIPS = [
  'Check balance & mini statement',
  'Print my passbook',
  'Apply for ₹25L home loan',
  'Update KYC & Aadhaar',
  'Withdraw ₹60,000 cash',
];

export default function GuestKiosk({ state, onStateUpdate }) {
  const [guestName, setGuestName] = useState('Ananya Sharma');
  const [segment, setSegment] = useState('Retail');
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAsk = async (textToSubmit) => {
    const q = (textToSubmit ?? query).trim();
    if (!q) return;
    setSubmitting(true);
    const res = await askKiosk({ query: q, guest_name: guestName, segment });
    setResponse(res);
    setSubmitting(false);
    if (onStateUpdate) onStateUpdate();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Self-Service RAG Kiosk · {state.branch_info.branch_name}
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            How can we help you today?
          </h2>
          <p className="text-sm text-slate-500">
            Skip unnecessary queues—instant digital self-service or smart counter triage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Your Name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="Retail">Retail Customer</option>
            <option value="Priority">Priority / Wealth</option>
            <option value="Senior">Senior Citizen</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQuery(chip);
                handleAsk(chip);
              }}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 transition"
            >
              {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe what you need (e.g., 'Need a home loan or mini statement')..."
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Ask AI
          </button>
        </form>
      </div>

      {response && (
        <div
          className={`rounded-2xl border p-6 shadow-sm space-y-4 ${
            response.is_digital_eligible
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-indigo-50 border-indigo-200'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {response.is_digital_eligible ? (
                <Smartphone className="h-6 w-6 text-emerald-600" />
              ) : (
                <TicketCheck className="h-6 w-6 text-indigo-600" />
              )}
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {response.is_digital_eligible
                    ? 'Instant Self-Service Available!'
                    : `Smart Token Issued: ${response.token_assigned?.token_id}`}
                </h3>
                <p className="text-xs font-medium text-slate-600">
                  Channel: {response.redirect_channel}
                </p>
              </div>
            </div>
            {response.is_digital_eligible && <QrCode className="h-10 w-10 text-emerald-700" />}
          </div>

          <p className="text-sm text-slate-800">{response.reply_text}</p>

          <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
            {(response.redirect_steps || []).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
