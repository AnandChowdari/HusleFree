export const SCENARIOS = [
  {
    id: 'normal',
    label: 'Normal Day',
    shortLabel: 'Normal Day',
    window: 'Steady State',
    phaseMatch: 'Steady State',
  },
  {
    id: 'salary_rush',
    label: 'Days 1–5: Salary & Pension',
    shortLabel: 'Days 1–5 · Salary Rush',
    window: 'Days 1–5',
    phaseMatch: 'Salary & Pension',
  },
  {
    id: 'emi_cycle',
    label: 'Days 6–10: EMI & Bill Cycle',
    shortLabel: 'Days 6–10 · EMI & Bills',
    window: 'Days 6–10',
    phaseMatch: 'EMI, Rent & Bill',
  },
  {
    id: 'mid_month',
    label: 'Days 11–20: Advisory Wave',
    shortLabel: 'Days 11–20 · Advisory',
    window: 'Days 11–20',
    phaseMatch: 'Advisory Wave',
  },
  {
    id: 'sme_cycle',
    label: 'Days 21–25: SME Pre-Closing',
    shortLabel: 'Days 21–25 · SME Closing',
    window: 'Days 21–25',
    phaseMatch: 'SME & Commercial',
  },
  {
    id: 'month_end',
    label: 'Days 26–31: Month-End Rush',
    shortLabel: 'Days 26–31 · Month-End',
    window: 'Days 26–31',
    phaseMatch: 'Month-End Closing',
  },
];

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
