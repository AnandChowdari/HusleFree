// Design tokens (see /DESIGN.md). Spread into tailwind.config.js -> theme.extend.
export const colors = {
  ink: { 900: '#0B1F3A', 800: '#132B4D', 700: '#1E3A5F' },
  canvas: '#F6F8FB',
  line: '#E2E8F0',
  brand: { 50: '#F0FDFA', 100: '#CCFBF1', 500: '#14B8A6', 600: '#0D9488', 700: '#0F766E' },
  ok: { DEFAULT: '#10B981', soft: '#ECFDF5', ink: '#047857' },
  warn: { DEFAULT: '#F59E0B', soft: '#FFFBEB', ink: '#B45309' },
  danger: { DEFAULT: '#F43F5E', soft: '#FFF1F2', ink: '#BE123C' },
  info: { DEFAULT: '#6366F1', soft: '#EEF2FF', ink: '#4338CA' },
  senior: { DEFAULT: '#8B5CF6', soft: '#F5F3FF', ink: '#6D28D9' },
};

export const tailwindExtend = {
  colors,
  fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'] },
  boxShadow: {
    card: '0 1px 2px rgba(15,23,42,.04), 0 4px 16px rgba(15,23,42,.06)',
    lift: '0 2px 4px rgba(15,23,42,.06), 0 12px 32px rgba(15,23,42,.10)',
    glow: '0 0 0 4px rgba(20,184,166,.18)',
  },
  borderRadius: { xl: '12px', '2xl': '16px' },
  transitionTimingFunction: { 'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)' },
};

// Recharts styling (DESIGN.md §9).
export const chart = {
  footfall: '#14B8A6',
  capacity: '#CBD5E1',
  over: '#F43F5E',
  secondary: '#6366F1',
  grid: '#EEF2F7',
  tick: { fill: '#94A3B8', fontSize: 12 },
  tooltip: {
    contentStyle: {
      borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(15,23,42,.08)',
      fontVariantNumeric: 'tabular-nums', fontSize: 13,
    },
    cursor: { fill: 'rgba(20,184,166,.06)' },
  },
};

export const STATUS_STYLE = {
  Normal: { text: 'text-ok-ink', bg: 'bg-ok-soft', ring: 'ring-ok/30', bar: 'bg-ok', dot: 'bg-ok' },
  Busy: { text: 'text-warn-ink', bg: 'bg-warn-soft', ring: 'ring-warn/30', bar: 'bg-warn', dot: 'bg-warn' },
  Overloaded: { text: 'text-danger-ink', bg: 'bg-danger-soft', ring: 'ring-danger/30', bar: 'bg-danger', dot: 'bg-danger' },
};

export const SEVERITY_STYLE = {
  High: { text: 'text-danger-ink', bg: 'bg-danger-soft', border: 'border-l-danger' },
  Medium: { text: 'text-warn-ink', bg: 'bg-warn-soft', border: 'border-l-warn' },
  Low: { text: 'text-info-ink', bg: 'bg-info-soft', border: 'border-l-info' },
};

export const SEGMENT_STYLE = {
  Senior: 'bg-senior-soft text-senior-ink',
  Priority: 'bg-info-soft text-info-ink',
  Retail: 'bg-slate-100 text-slate-600',
};
