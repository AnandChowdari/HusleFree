// UI primitives + domain components (DESIGN.md §6). Props use CONTEXT.md JSON shapes directly.
import { useEffect, useRef, useState, Children } from 'react';
import {
  Area, Bar, CartesianGrid, ComposedChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Check, ChevronDown, Circle, Inbox, Sparkles, TriangleAlert } from 'lucide-react';
import { chart, SEGMENT_STYLE, SEVERITY_STYLE, STATUS_STYLE } from './tokens';
import { ACTION_ICON, KPI_ICON, KPI_LABEL, ROLE_ICON, STATUS_ICON, modifierIcon } from './icons';

const cx = (...c) => c.filter(Boolean).join(' ');

// ---------------------------------------------------------------- primitives

export function Card({ className, children, hover, ...rest }) {
  return <div className={cx('card', hover && 'card-hover', className)} {...rest}>{children}</div>;
}

export function CardHeader({ icon: Icon, title, subtitle, right, className }) {
  return (
    <div className={cx('flex items-start justify-between gap-3 px-5 pt-5 pb-3', className)}>
      <div className="flex items-center gap-2.5">
        {Icon && <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={17} strokeWidth={1.75} /></span>}
        <div>
          <h2 className="text-[15px] leading-6">{title}</h2>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

const BTN = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 shadow-sm',
  secondary: 'bg-white text-ink-900 border border-line hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100',
  danger: 'bg-danger text-white hover:brightness-95',
  dark: 'bg-ink-900 text-white hover:bg-ink-800',
};
const BTN_SIZE = { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base' };

export function Button({ variant = 'primary', size = 'md', icon: Icon, loading, className, children, ...rest }) {
  return (
    <button
      className={cx('inline-flex items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none', BTN[variant], BTN_SIZE[size], className)}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading ? <TypingDots light={variant === 'primary' || variant === 'dark'} /> : Icon && <Icon size={size === 'lg' ? 20 : 16} strokeWidth={2} />}
      {children}
    </button>
  );
}

export function Chip({ icon: Icon, className, children }) {
  return <span className={cx('chip', className)}>{Icon && <Icon size={13} strokeWidth={2} />}{children}</span>;
}

export function AIChip({ label = 'AI' }) {
  return <Chip icon={Sparkles} className="bg-gradient-to-r from-brand-50 to-info-soft text-brand-700 ring-1 ring-brand-100">{label}</Chip>;
}

export function StatusPill({ status }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE.Normal;
  const Icon = STATUS_ICON[status] || STATUS_ICON.Normal;
  return <Chip icon={Icon} className={cx(s.bg, s.text)}>{status}</Chip>;
}

export function SeverityBadge({ severity }) {
  const s = SEVERITY_STYLE[severity] || SEVERITY_STYLE.Low;
  return <Chip className={cx(s.bg, s.text)}>{severity}</Chip>;
}

export function SegmentBadge({ segment }) {
  return <Chip className={SEGMENT_STYLE[segment] || SEGMENT_STYLE.Retail}>{segment}</Chip>;
}

export function RoleIcon({ role, size = 18, className }) {
  const Icon = ROLE_ICON[role] || ROLE_ICON.CSO;
  return <Icon size={size} strokeWidth={1.75} className={className} />;
}

export function ModifierChip({ text }) {
  const Icon = modifierIcon(text);
  return <Chip icon={Icon} className="bg-warn-soft text-warn-ink">{text}</Chip>;
}

export function ProgressBar({ value, max = 10, status = 'Normal' }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={cx('h-full rounded-full animate-grow transition-all duration-500', (STATUS_STYLE[status] || STATUS_STYLE.Normal).bar)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Skeleton({ className }) { return <div className={cx('skeleton', className)} />; }

export function EmptyState({ icon: Icon = Inbox, title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 text-slate-400"><Icon size={20} /></span>
      <p className="text-sm font-medium text-ink-900">{title}</p>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export function TypingDots({ light }) {
  const c = light ? 'bg-white' : 'bg-brand-500';
  return (
    <span className="inline-flex items-center gap-1">
      {[0, 1, 2].map((i) => <span key={i} className={cx('typing-dot h-1.5 w-1.5 rounded-full', c)} style={{ animationDelay: `${i * 0.15}s` }} />)}
    </span>
  );
}

/** Counts from the previous value to the new one; flashes when it changes. */
export function AnimatedNumber({ value = 0, duration = 600, suffix = '', className }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current, to = Number(value) || 0;
    prev.current = to;
    if (from === to) return undefined;
    let raf; const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className={cx('num', className)}>{shown}{suffix}</span>;
}

/** Staggered entrance for a list of children. */
export function Stagger({ children, step = 50, className }) {
  return (
    <div className={className}>
      {Children.toArray(children).map((child, i) => (
        <div key={child.key ?? i} className="animate-rise" style={{ animationDelay: `${i * step}ms` }}>{child}</div>
      ))}
    </div>
  );
}

/** Adds .animate-flash for one cycle whenever `watch` changes. */
export function useFlash(watch) {
  const [flash, setFlash] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 900);
    return () => clearTimeout(t);
  }, [watch]);
  return flash ? 'animate-flash' : '';
}

// ---------------------------------------------------------------- domain components

export function StatTile({ kpiKey, value, danger }) {
  const Icon = KPI_ICON[kpiKey];
  const isAlert = danger ?? (kpiKey === 'sla_breach_count' && value > 0);
  const flash = useFlash(value);
  return (
    <Card className={cx('p-5', flash, isAlert && 'border-danger/40 bg-danger-soft/40')}>
      <div className="flex items-center justify-between">
        <span className="eyebrow">{KPI_LABEL[kpiKey] || kpiKey}</span>
        {Icon && <Icon size={18} strokeWidth={1.75} className={isAlert ? 'text-danger' : 'text-slate-400'} />}
      </div>
      <div className={cx('mt-3 text-3xl font-semibold tracking-tight', isAlert ? 'text-danger-ink' : 'text-ink-900')}>
        <AnimatedNumber value={value} suffix={kpiKey === 'avg_wait_mins' ? 'm' : ''} />
      </div>
    </Card>
  );
}

export function KpiRow({ kpis = {} }) {
  const keys = ['avg_wait_mins', 'total_in_queue', 'digital_deflected_count', 'active_staff_count', 'sla_breach_count'];
  return (
    <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {keys.map((k) => <StatTile key={k} kpiKey={k} value={kpis[k] ?? 0} />)}
    </Stagger>
  );
}

export function CounterCard({ counter, children }) {
  const s = STATUS_STYLE[counter.status] || STATUS_STYLE.Normal;
  const flash = useFlash(`${counter.staff_id}-${counter.queue_count}`);
  return (
    <Card hover className={cx('p-4', flash, counter.status === 'Overloaded' && 'animate-pulse-danger border-danger/40')}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={cx('grid h-9 w-9 place-items-center rounded-xl', s.bg, s.text)}><RoleIcon role={counter.role} /></span>
          <div>
            <p className="text-sm font-semibold text-ink-900">{counter.name}</p>
            <p className="text-xs text-slate-400">{counter.role} · {counter.id}</p>
          </div>
        </div>
        <StatusPill status={counter.status} />
      </div>
      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="eyebrow">Queue</p>
          <p className="num text-2xl font-semibold text-ink-900"><AnimatedNumber value={counter.queue_count} /></p>
        </div>
        <div className="text-right">
          <p className="eyebrow">Wait</p>
          <p className={cx('num text-2xl font-semibold', s.text)}>~<AnimatedNumber value={counter.avg_wait_mins} />m</p>
        </div>
      </div>
      <div className="mt-3"><ProgressBar value={counter.queue_count} max={10} status={counter.status} /></div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span className="truncate">{counter.staff_name}</span>
        {children}
      </div>
    </Card>
  );
}

export function RecommendationCard({ rec, onApprove, busy }) {
  const s = SEVERITY_STYLE[rec.severity] || SEVERITY_STYLE.Low;
  const Icon = ACTION_ICON[rec.action_type] || Sparkles;
  const [open, setOpen] = useState(rec.severity === 'High');
  return (
    <Card className={cx('border-l-[3px] p-4 animate-rise', s.border)}>
      <div className="flex items-start gap-3">
        <span className={cx('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl', s.bg, s.text)}><Icon size={16} strokeWidth={2} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5"><SeverityBadge severity={rec.severity} /><AIChip /></div>
          <p className="mt-1.5 text-sm font-semibold leading-snug text-ink-900">{rec.title}</p>
          <button onClick={() => setOpen(!open)} className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600">
            Why? <ChevronDown size={13} className={cx('transition', open && 'rotate-180')} />
          </button>
          {open && <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 animate-rise">{rec.reason}</p>}
        </div>
      </div>
      {onApprove && (
        <div className="mt-3 flex justify-end">
          <Button size="sm" icon={Check} loading={busy} onClick={() => onApprove(rec)}>Approve</Button>
        </div>
      )}
    </Card>
  );
}

function parseHour(slot = '') {
  const m = slot.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') h += 12;
  return h;
}

export function ForecastChart({ data = [], height = 260 }) {
  const rows = data.map((d) => ({ ...d, gap: Math.max(0, d.predicted_footfall - d.baseline_capacity) }));
  const lunch = rows.filter((r) => [13, 14].includes(parseHour(r.time_slot))).map((r) => r.time_slot);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={rows} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="ffFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chart.footfall} stopOpacity={0.28} />
            <stop offset="100%" stopColor={chart.footfall} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={chart.grid} strokeDasharray="4 4" />
        <XAxis dataKey="time_slot" tick={chart.tick} axisLine={false} tickLine={false} />
        <YAxis tick={chart.tick} axisLine={false} tickLine={false} allowDecimals={false} />
        {lunch.length > 0 && (
          <ReferenceArea x1={lunch[0]} x2={lunch[lunch.length - 1]} fill={chart.over} fillOpacity={0.06}
            label={{ value: 'Lunch stagger', position: 'insideTop', fill: '#BE123C', fontSize: 11 }} />
        )}
        <Tooltip {...chart.tooltip} />
        <Bar dataKey="baseline_capacity" name="Capacity" fill={chart.capacity} radius={[6, 6, 0, 0]} barSize={34} animationDuration={700} />
        <Area type="monotone" dataKey="predicted_footfall" name="Predicted footfall" stroke={chart.footfall} strokeWidth={2.5}
          fill="url(#ffFill)" dot={{ r: 4, fill: '#fff', stroke: chart.footfall, strokeWidth: 2 }} activeDot={{ r: 6 }} animationDuration={900} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function TokenRow({ token, action }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-line bg-white p-3 transition hover:border-brand-100 hover:shadow-card">
      <div className="flex items-center gap-3">
        <span className="num grid h-10 min-w-[3.25rem] place-items-center rounded-xl bg-ink-900 px-2 text-sm font-semibold text-white">{token.token_id}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="truncate text-sm font-semibold text-ink-900">{token.guest_name}</p>
            <SegmentBadge segment={token.segment} />
            {token.status === 'In Service' && <Chip className="bg-brand-50 text-brand-700">In service</Chip>}
          </div>
          <p className="truncate text-xs text-slate-500">{token.intent} · {token.assigned_counter} · ~{token.wait_mins}m</p>
        </div>
        {action}
      </div>
      {token.rag_staff_brief && (
        <>
          <button onClick={() => setOpen(!open)} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600">
            <Sparkles size={12} /> AI brief <ChevronDown size={12} className={cx('transition', open && 'rotate-180')} />
          </button>
          {open && <p className="mt-1.5 rounded-lg bg-brand-50/60 p-2.5 text-[13px] leading-relaxed text-slate-600 animate-rise">{token.rag_staff_brief}</p>}
        </>
      )}
    </div>
  );
}

/** Document checklist parsed from a staff brief ("confirmed X; MISSING Y; verify Z"). */
export function DocChecklist({ brief = '' }) {
  const grab = (re) => ((brief.match(re) || [])[1] || '').split(',').map((s) => s.trim()).filter(Boolean);
  const items = [
    ...grab(/confirmed ([^;.(]+)/i).map((d) => [d, 'ok']),
    ...grab(/MISSING ([^;.(]+)/).map((d) => [d, 'missing']),
    ...grab(/verify ([^;.(]+)/i).map((d) => [d, 'verify']),
  ];
  if (!items.length) return null;
  const meta = {
    ok: [Check, 'text-ok-ink bg-ok-soft'],
    missing: [TriangleAlert, 'text-danger-ink bg-danger-soft'],
    verify: [Circle, 'text-slate-500 bg-slate-100'],
  };
  return (
    <ul className="space-y-1.5">
      {items.map(([doc, kind]) => {
        const [Icon, cls] = meta[kind];
        return (
          <li key={doc + kind} className="flex items-center gap-2 text-sm">
            <span className={cx('grid h-5 w-5 place-items-center rounded-full', cls)}><Icon size={12} strokeWidth={2.5} /></span>
            <span className={kind === 'missing' ? 'text-danger-ink' : 'text-ink-900'}>{doc}</span>
          </li>
        );
      })}
    </ul>
  );
}

export const SCENARIOS = [
  ['normal', 'Normal'], ['salary_rush', 'Salary Rush'], ['emi_cycle', 'EMI Cycle'], ['mid_month', 'Mid-Month'],
  ['sme_cycle', 'SME Cycle'], ['month_end', 'Month-End'], ['upi_outage', 'UPI Outage'],
];

export function ScenarioBar({ active, onChange, loading }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-white p-1 shadow-card">
      {SCENARIOS.map(([key, label]) => (
        <button key={key} onClick={() => onChange(key)} disabled={loading}
          className={cx('rounded-xl px-3.5 py-1.5 text-sm font-medium transition',
            active === key ? 'bg-ink-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 hover:text-ink-900')}>
          {label}
        </button>
      ))}
    </div>
  );
}

export { modifierIcon };
