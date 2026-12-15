export const SCENARIOS = [
  {
    id: 'normal',
    label: 'Normal Day',
    window: 'Steady State',
    phaseMatch: 'Steady State',
  },
  {
    id: 'salary_rush',
    label: 'Days 1–5: Salary & Pension',
    window: 'Days 1–5',
    phaseMatch: 'Salary & Pension',
  },
  {
    id: 'emi_cycle',
    label: 'Days 6–10: EMI & Bill Cycle',
    window: 'Days 6–10',
    phaseMatch: 'EMI, Rent & Bill',
  },
  {
    id: 'mid_month',
    label: 'Days 11–20: Advisory Wave',
    window: 'Days 11–20',
    phaseMatch: 'Advisory Wave',
  },
  {
    id: 'sme_cycle',
    label: 'Days 21–25: SME Pre-Closing',
    window: 'Days 21–25',
    phaseMatch: 'SME & Commercial',
  },
  {
    id: 'month_end',
    label: 'Days 26–31: Month-End Rush',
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
    card: 'border-rose-300 bg-rose-50/80 text-rose-950',
    badge: 'bg-rose-600 text-white',
    bar: 'bg-rose-500',
    dot: 'bg-rose-500',
  },
  Busy: {
    card: 'border-amber-300 bg-amber-50/80 text-amber-950',
    badge: 'bg-amber-500 text-white',
    bar: 'bg-amber-500',
    dot: 'bg-amber-500',
  },
  Normal: {
    card: 'border-emerald-300 bg-emerald-50/70 text-emerald-950',
    badge: 'bg-emerald-600 text-white',
    bar: 'bg-emerald-500',
    dot: 'bg-emerald-500',
  },
};
