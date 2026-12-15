import React from 'react';
import { AlertTriangle, Clock, ShieldCheck, Sparkles, Users } from 'lucide-react';

export default function KpiStrip({ kpis = {} }) {
  const avgWait = kpis.avg_wait_mins ?? 0;
  const totalInQueue = kpis.total_in_queue ?? 0;
  const deflected = kpis.digital_deflected_count ?? 0;
  const activeStaff = kpis.active_staff_count ?? 0;
  const slaBreaches = kpis.sla_breach_count ?? 0;

  const waitTone =
    avgWait >= 15
      ? 'critical'
      : avgWait >= 10
        ? 'warning'
        : 'healthy';

  const queueTone =
    totalInQueue >= 20
      ? 'critical'
      : totalInQueue >= 14
        ? 'warning'
        : 'neutral';

  const slaTone = slaBreaches > 0 ? 'critical' : 'healthy';

  const cards = [
    {
      label: 'Avg Wait Time',
      value: `${avgWait}m`,
      subtext: avgWait >= 15 ? 'Exceeds 15m SLA target' : avgWait >= 10 ? 'Approaching SLA limit' : 'Within 15m SLA target',
      icon: Clock,
      tone: waitTone,
    },
    {
      label: 'Total In Queue',
      value: totalInQueue,
      subtext: totalInQueue >= 20 ? 'High branch congestion' : 'Active waiting guests',
      icon: Users,
      tone: queueTone,
    },
    {
      label: 'Digital Deflected',
      value: deflected,
      subtext: 'Resolved via App / Kiosk',
      icon: Sparkles,
      tone: 'indigo',
    },
    {
      label: 'Active Staff',
      value: activeStaff,
      subtext: 'Cross-skilled floor roster',
      icon: ShieldCheck,
      tone: 'neutral',
    },
    {
      label: 'SLA Breaches',
      value: slaBreaches,
      subtext: slaBreaches > 0 ? 'Counters >= 15m wait' : 'All counters within SLA',
      icon: AlertTriangle,
      tone: slaTone,
    },
  ];

  return (
    <section className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </section>
  );
}

const TONE_STYLES = {
  critical: {
    container: 'border-rose-300 bg-rose-50/90 ring-1 ring-rose-200',
    label: 'text-rose-700',
    value: 'text-rose-900',
    subtext: 'text-rose-700 font-medium',
    iconWrap: 'bg-rose-100 text-rose-700',
  },
  warning: {
    container: 'border-amber-300 bg-amber-50/80',
    label: 'text-amber-800',
    value: 'text-amber-950',
    subtext: 'text-amber-800 font-medium',
    iconWrap: 'bg-amber-100 text-amber-700',
  },
  healthy: {
    container: 'border-emerald-200 bg-emerald-50/50',
    label: 'text-emerald-700',
    value: 'text-emerald-950',
    subtext: 'text-emerald-700',
    iconWrap: 'bg-emerald-100 text-emerald-700',
  },
  indigo: {
    container: 'border-indigo-200 bg-indigo-50/50',
    label: 'text-indigo-700',
    value: 'text-indigo-950',
    subtext: 'text-indigo-700',
    iconWrap: 'bg-indigo-100 text-indigo-700',
  },
  neutral: {
    container: 'border-slate-200 bg-white',
    label: 'text-slate-500',
    value: 'text-slate-900',
    subtext: 'text-slate-500',
    iconWrap: 'bg-slate-100 text-slate-700',
  },
};

function KpiCard({ label, value, subtext, icon: Icon, tone }) {
  const style = TONE_STYLES[tone] || TONE_STYLES.neutral;

  return (
    <div className={`rounded-2xl border p-4 shadow-sm transition ${style.container}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-semibold uppercase tracking-wide ${style.label}`}>
          {label}
        </span>
        <span className={`h-7 w-7 rounded-lg flex items-center justify-center ${style.iconWrap}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className={`mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight ${style.value}`}>
        {value}
      </div>
      <p className={`mt-1 text-[11px] leading-snug ${style.subtext}`}>{subtext}</p>
    </div>
  );
}
