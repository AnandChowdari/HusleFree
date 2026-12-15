import React from 'react';
import { AlertTriangle, Clock, ShieldCheck, Smartphone, Users } from 'lucide-react';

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
      label: 'Average Wait',
      value: `${avgWait} min`,
      subtext:
        avgWait >= 15
          ? 'Over 15m target — needs help'
          : avgWait >= 10
            ? 'Getting close to 15m limit'
            : 'Healthy (under 15m goal)',
      icon: Clock,
      tone: waitTone,
    },
    {
      label: 'Customers Waiting',
      value: totalInQueue,
      subtext: totalInQueue >= 20 ? 'High branch crowd right now' : 'Across all active desks',
      icon: Users,
      tone: queueTone,
    },
    {
      label: 'Solved Without Line',
      value: deflected,
      subtext: 'Helped via App or Self-Kiosk',
      icon: Smartphone,
      tone: 'indigo',
    },
    {
      label: 'Staff on Duty',
      value: activeStaff,
      subtext: 'Ready to move between desks',
      icon: ShieldCheck,
      tone: 'neutral',
    },
    {
      label: 'Long Waits (15m+)',
      value: slaBreaches,
      subtext:
        slaBreaches > 0
          ? `${slaBreaches} desk${slaBreaches > 1 ? 's' : ''} delayed past 15m`
          : 'Zero delayed counters',
      icon: AlertTriangle,
      tone: slaTone,
    },
  ];

  return (
    <section aria-label="Branch Snapshot" className="grid grid-cols-2 md:grid-cols-5 gap-3">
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
    container: 'border-emerald-200 bg-emerald-50/60',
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
    label: 'text-slate-600',
    value: 'text-slate-900',
    subtext: 'text-slate-500',
    iconWrap: 'bg-slate-100 text-slate-700',
  },
};

function KpiCard({ label, value, subtext, icon: Icon, tone }) {
  const style = TONE_STYLES[tone] || TONE_STYLES.neutral;

  return (
    <div className={`rounded-2xl border p-4 shadow-xs transition ${style.container}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-semibold ${style.label}`}>
          {label}
        </span>
        <span className={`h-7 w-7 rounded-lg flex items-center justify-center ${style.iconWrap}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className={`mt-2 text-2xl sm:text-3xl font-bold tracking-tight ${style.value}`}>
        {value}
      </div>
      <p className={`mt-1 text-xs leading-snug ${style.subtext}`}>{subtext}</p>
    </div>
  );
}
