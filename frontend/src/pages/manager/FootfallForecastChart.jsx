import React from 'react';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const row = payload[0]?.payload;
  const footfall = row?.predicted_footfall ?? 0;
  const capacity = row?.baseline_capacity ?? 0;
  const diff = footfall - capacity;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur px-3.5 py-2.5 shadow-lg text-xs space-y-1">
      <p className="font-bold text-slate-900">{label}</p>
      <div className="flex items-center justify-between gap-4 text-rose-700 font-medium">
        <span>Expected Visitors:</span>
        <span className="font-bold">{footfall} guests</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-emerald-700 font-medium">
        <span>Staff Capacity:</span>
        <span className="font-bold">{capacity} guests</span>
      </div>
      <div
        className={`pt-1 border-t border-slate-100 font-semibold ${
          diff > 0 ? 'text-rose-600' : 'text-emerald-600'
        }`}
      >
        {diff > 0
          ? `Crowd exceeds staff by +${diff} guests`
          : `Comfortable room for ${Math.abs(diff)} more`}
      </div>
    </div>
  );
}

export default function FootfallForecastChart({ forecast = [] }) {
  const chartData = forecast.map((item) => ({
    ...item,
    overload_delta: Math.max(0, (item.predicted_footfall ?? 0) - (item.baseline_capacity ?? 0)),
  }));

  const overloadSlots = chartData.filter((d) => d.overload_delta > 0);
  const peakSlot = overloadSlots.reduce(
    (best, cur) => (!best || cur.overload_delta > best.overload_delta ? cur : best),
    null,
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Next 4 Hours · Expected Crowd
            </h3>
            <p className="text-xs text-slate-500">
              Red area above the green line means more visitors than desks can handle smoothly.
            </p>
          </div>
        </div>

        {peakSlot ? (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold shrink-0">
            <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0" />
            <span>
              Peak rush at {peakSlot.time_slot}: +{peakSlot.overload_delta} extra guests
            </span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>All 4 hours within staff capacity</span>
          </div>
        )}
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="footfallFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="capacityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="time_slot" stroke="#64748b" fontSize={12} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<ForecastTooltip />} />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Area
              type="monotone"
              dataKey="predicted_footfall"
              name="Expected Visitors"
              stroke="#e11d48"
              strokeWidth={2.5}
              fill="url(#footfallFill)"
              activeDot={{ r: 5 }}
            />
            <Area
              type="monotone"
              dataKey="baseline_capacity"
              name="Staff Capacity"
              stroke="#059669"
              strokeWidth={2}
              fill="url(#capacityFill)"
            />
            <Line
              type="monotone"
              dataKey="baseline_capacity"
              stroke="#059669"
              strokeDasharray="5 4"
              strokeWidth={2}
              dot={{ r: 3, fill: '#059669' }}
              legendType="none"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
