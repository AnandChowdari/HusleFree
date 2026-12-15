/**
 * Editable service duration configuration (in minutes) per request type.
 * Walk-in / unknown requests fall back to the assigned counter's avgServiceMins.
 */
export const SERVICE_TIMES: Record<string, number> = {
  'Check balance & mini statement': 2,
  'Print my passbook': 3,
  'Reset ATM PIN / UPI': 4,
  'Withdraw ₹60,000 cash': 5,
  'Failed EMI auto-debit dispute': 12,
  'SME vendor GST RTGS': 15,
  'Apply for ₹25L home loan': 25,
};

export interface ServiceOption {
  label: string;
  mins: number | null; // null => uses counter.avgServiceMins
}

export const WALKIN_SERVICE_OPTIONS: ServiceOption[] = [
  { label: 'Walk-in', mins: null },
  { label: 'Withdraw ₹60,000 cash', mins: SERVICE_TIMES['Withdraw ₹60,000 cash'] },
  { label: 'Failed EMI auto-debit dispute', mins: SERVICE_TIMES['Failed EMI auto-debit dispute'] },
  { label: 'SME vendor GST RTGS', mins: SERVICE_TIMES['SME vendor GST RTGS'] },
  { label: 'Apply for ₹25L home loan', mins: SERVICE_TIMES['Apply for ₹25L home loan'] },
  { label: 'Check balance & mini statement', mins: SERVICE_TIMES['Check balance & mini statement'] },
  { label: 'Print my passbook', mins: SERVICE_TIMES['Print my passbook'] },
  { label: 'Reset ATM PIN / UPI', mins: SERVICE_TIMES['Reset ATM PIN / UPI'] },
];

export function getServiceMinutes(serviceName: string, counterAvgMins: number = 3): number {
  if (!serviceName) return counterAvgMins;
  if (serviceName in SERVICE_TIMES) {
    return SERVICE_TIMES[serviceName];
  }
  const s = serviceName.toLowerCase();
  if (s.includes('balance') || s.includes('mini') || s.includes('statement')) return 2;
  if (s.includes('passbook')) return 3;
  if (s.includes('pin') || s.includes('upi')) return 4;
  if (s.includes('60,000') || s.includes('cash') || s.includes('withdraw')) return 5;
  if (s.includes('emi') || s.includes('dispute') || s.includes('nach')) return 12;
  if (s.includes('sme') || s.includes('gst') || s.includes('rtgs')) return 15;
  if (s.includes('home loan') || s.includes('25l') || s.includes('loan')) return 25;
  return counterAvgMins;
}
