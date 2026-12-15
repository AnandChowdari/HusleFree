// Icon vocabulary (DESIGN.md §7). One place, so every screen uses the same symbol for the same thing.
import {
  AlertOctagon, AlertTriangle, ArrowLeftRight, Banknote, Briefcase, CalendarClock, CheckCircle2, Clock,
  Coffee, HandHelping, Landmark, ShieldCheck, Smartphone, Sparkles, Timer, TrendingUp, UserCheck, UserCog,
  Users, WifiOff, Zap,
} from 'lucide-react';

export const ROLE_ICON = {
  Teller: Banknote,
  CSO: UserCog,
  'Loan Officer': Landmark,
  RM: Briefcase,
  'Floor Greeter': HandHelping,
};

export const STATUS_ICON = { Normal: CheckCircle2, Busy: Clock, Overloaded: AlertTriangle };

export const ACTION_ICON = { REASSIGN: ArrowLeftRight, DEFLECT: Smartphone, APPROVAL_BLOCK: ShieldCheck };

export const KPI_ICON = {
  avg_wait_mins: Timer,
  total_in_queue: Users,
  digital_deflected_count: Smartphone,
  active_staff_count: UserCheck,
  sla_breach_count: AlertOctagon,
};

export const KPI_LABEL = {
  avg_wait_mins: 'Avg wait',
  total_in_queue: 'In queue',
  digital_deflected_count: 'Digital deflections',
  active_staff_count: 'Active staff',
  sla_breach_count: 'SLA breaches',
};

// Modifier chips in the header ("Post-Holiday Spike", "Digital/UPI Outage", ...).
export function modifierIcon(text = '') {
  const t = text.toLowerCase();
  if (t.includes('outage') || t.includes('upi')) return WifiOff;
  if (t.includes('lunch')) return Coffee;
  if (t.includes('holiday')) return CalendarClock;
  return Zap;
}

export { Sparkles as AIIcon, TrendingUp as ForecastIcon };
