import React from 'react';
import { AlertCircle, BarChart3, CheckCircle2, PieChart as PieIcon, TrendingUp } from 'lucide-react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const BAR_COLORS = {
  Overloaded: '#e11d48',
  Busy: '#f59e0b',
  Normal: '#10b981',
};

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
          : `Room for ${Math.abs(diff)} more guests`}
      </div>
    </div>
  );
}

function CounterBarTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const c = payload[0]?.payload;
  if (!c) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur px-3 py-2 shadow-lg text-xs space-y-1">
      <p className="font-bold text-slate-900">
        {c.name} ({c.role})
      </p>
      <p className="text-slate-600">
        Avg Wait: <span className="font-bold text-slate-900">{c.avg_wait_mins} min</span>
      </p>
      <p className="text-slate-600">
        In Queue: <span className="font-bold text-slate-900">{c.queue_count} waiting</span>
      </p>
      <p className="text-slate-500">Status: {c.status}</p>
    </div>
  );
}

function ChannelPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-slate-900">{item.name}</p>
      <p className="text-slate-600 mt-0.5">
        <span className="font-bold text-slate-900">{item.value}</span> guests
      </p>
    </div>
  );
}

export default function FootfallForecastChart({
  forecast = [],
  counters = [],
  kpis = {},
}) {
  const chartData = forecast.map((item) => ({
    ...item,
    overload_delta: Math.max(0, (item.predicted_footfall ?? 0) - (item.baseline_capacity ?? 0)),
  }));

  const overloadSlots = chartData.filter((d) => d.overload_delta > 0);
  const peakSlot = overloadSlots.reduce(
    (best, cur) => (!best || cur.overload_delta > best.overload_delta ? cur : best),
    null,
  );

  const counterBarData = counters.map((c) => ({
    ...c,
    shortName: c.id,
  }));

  const digitalCount = kpis.digital_deflected_count ?? 0;
  const queueCount = kpis.total_in_queue ?? 0;
  const totalServedOrWaiting = Math.max(1, digitalCount + queueCount);
  const digitalPct = Math.round((digitalCount / totalServedOrWaiting) * 100);

  const channelData = [
    { name: 'Solved via App / Kiosk', value: digitalCount, color: '#4f46e5' },
    { name: 'Waiting at Counters', value: queueCount, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-4">
      {/* Graph 1: Area + Line Forecast Chart */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <TrendingUp className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Upcoming 4-Hour Crowd Forecast
              </h3>
              <p className="text-xs text-slate-500">
                Expected walk-in visitors compared with current desk capacity.
              </p>
            </div>
          </div>

          {peakSlot ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold shrink-0">
              <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0" />
              <span>
                Peak at {peakSlot.time_slot}: +{peakSlot.overload_delta} over capacity
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shrink-0">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>All 4 hours within capacity</span>
            </div>
          )}
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
              <XAxis dataKey="time_slot" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<ForecastTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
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

      {/* Graph 2 & Graph 3: Bar Chart + Donut Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Graph 2: Bar Chart - Wait Time by Counter */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <BarChart3 className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Wait Time by Counter</h3>
                <p className="text-[11px] text-slate-500">Minutes waiting vs. 15m limit</p>
              </div>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={counterBarData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="shortName" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} unit="m" />
                <Tooltip content={<CounterBarTooltip />} />
                <ReferenceLine
                  y={15}
                  stroke="#e11d48"
                  strokeDasharray="4 4"
                  label={{ value: '15m goal', position: 'insideTopRight', fill: '#e11d48', fontSize: 10 }}
                />
                <Bar dataKey="avg_wait_mins" radius={[6, 6, 0, 0]} maxBarSize={34}>
                  {counterBarData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={BAR_COLORS[entry.status] || BAR_COLORS.Normal}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Graph 3: Donut Chart - Digital Self-Service vs Counter Queue */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <PieIcon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Service Channel Split</h3>
                <p className="text-[11px] text-slate-500">Self-service vs. in-branch line</p>
              </div>
            </div>
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              {digitalPct}% Digital
            </span>
          </div>

          <div className="h-44 w-full flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={58}
                    paddingAngle={3}
                  >
                    {channelData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChannelPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-1/2 space-y-2.5 pr-1">
              {channelData.map((item) => (
                <div key={item.name} className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.name}</span>
                  </div>
                  <p className="text-base font-bold text-slate-900 pl-4">
                    {item.value} guests
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
