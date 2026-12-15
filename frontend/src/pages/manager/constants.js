export const SCENARIOS = [
  {
    id: 'normal',
    label: 'Normal Day',
    shortLabel: 'Steady Day',
    window: 'Days 16–20',
    phaseMatch: 'Steady State',
    defaultDay: 18,
    loadTier: 'normal',
    summary: 'Balanced customer traffic with short queues across all counters.',
  },
  {
    id: 'salary_rush',
    label: 'Days 1–5: Salary & Pension',
    shortLabel: 'Salary & Pension Rush',
    window: 'Days 1–5',
    phaseMatch: 'Salary & Pension',
    defaultDay: 3,
    loadTier: 'peak',
    summary: 'Heavy cash withdrawals, salary payouts, and senior pension visits.',
  },
  {
    id: 'emi_cycle',
    label: 'Days 6–10: EMI & Bill Cycle',
    shortLabel: 'EMI & Bill Cycle',
    window: 'Days 6–10',
    phaseMatch: 'EMI, Rent & Bill',
    defaultDay: 8,
    loadTier: 'busy',
    summary: 'High volume of EMI bounce inquiries, cheque clearing, and bill mandates.',
  },
  {
    id: 'mid_month',
    label: 'Days 11–20: Advisory Wave',
    shortLabel: 'Advisory Wave',
    window: 'Days 11–15',
    phaseMatch: 'Advisory Wave',
    defaultDay: 15,
    loadTier: 'busy',
    summary: 'Longer loan and wealth consultations with staggered lunch-hour staffing.',
  },
  {
    id: 'sme_cycle',
    label: 'Days 21–25: SME Pre-Closing',
    shortLabel: 'SME Pre-Closing',
    window: 'Days 21–25',
    phaseMatch: 'SME & Commercial',
    defaultDay: 23,
    loadTier: 'busy',
    summary: 'Business settlements, GST payments, and corporate approval requests.',
  },
  {
    id: 'month_end',
    label: 'Days 26–31: Month-End Rush',
    shortLabel: 'Month-End Rush',
    window: 'Days 26–31',
    phaseMatch: 'Month-End Closing',
    defaultDay: 29,
    loadTier: 'peak',
    summary: 'Peak month-end deposits, renewals, and closing targets across all desks.',
  },
];

export function getScenarioForDayOfMonth(day) {
  if (day <= 5) return SCENARIOS.find((s) => s.id === 'salary_rush');
  if (day <= 10) return SCENARIOS.find((s) => s.id === 'emi_cycle');
  if (day <= 15) return SCENARIOS.find((s) => s.id === 'mid_month');
  if (day <= 20) return SCENARIOS.find((s) => s.id === 'normal');
  if (day <= 25) return SCENARIOS.find((s) => s.id === 'sme_cycle');
  return SCENARIOS.find((s) => s.id === 'month_end');
}

export const STAFF_ROLES = [
  'Teller',
  'CSO',
  'Loan Officer',
  'RM',
  'Floor Greeter',
];

export const SEVERITY_ORDER = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export const COUNTER_STATUS_STYLES = {
  Overloaded: {
    card: 'border-rose-300 bg-rose-50/70 text-slate-900',
    badge: 'bg-rose-600 text-white',
    bar: 'bg-rose-500',
    dot: 'bg-rose-500',
    friendlyStatus: 'Overloaded · Needs Help',
    waitText: 'text-rose-700',
  },
  Busy: {
    card: 'border-amber-300 bg-amber-50/60 text-slate-900',
    badge: 'bg-amber-500 text-white',
    bar: 'bg-amber-500',
    dot: 'bg-amber-500',
    friendlyStatus: 'Busy · Watch Closely',
    waitText: 'text-amber-700',
  },
  Normal: {
    card: 'border-emerald-200 bg-white text-slate-900',
    badge: 'bg-emerald-600 text-white',
    bar: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    friendlyStatus: 'Normal · Smooth',
    waitText: 'text-emerald-700',
  },
};
