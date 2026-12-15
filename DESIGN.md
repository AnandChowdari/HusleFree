# DESIGN.md — Branch Optimizer Design System ("Calm Control")

**Goal:** a judge should understand the branch's state in 3 seconds and trust the AI in 10. The look is calm and premium, like a fintech product: quiet surfaces, one confident accent, colour used only for meaning, and motion that explains change.

Stack: React 18 · Tailwind 3 · lucide-react icons · Recharts. No extra dependencies.
Code: `frontend/src/design/` (`theme.css`, `tokens.js`, `ui.jsx`, `icons.js`).

---

## 1. Principles
1. **Status first.** Every screen opens with the answer: *is the branch OK?* Then the why, then the action.
2. **Colour = meaning.** Neutrals carry the layout. Emerald, amber and rose appear only for Normal, Busy and Overloaded. Teal is the single brand/action colour.
3. **AI is visible but humble.** AI output gets a subtle sparkle chip and plain-English reasoning, never a wall of text.
4. **Motion explains state change.** Numbers count up, cards rise in, overloaded counters pulse softly. Nothing loops without meaning.
5. **One primary action per view.** Example: "Approve & Reassign".

## 2. Colour tokens
| Token | Hex | Use |
|---|---|---|
| `ink-900` | `#0B1F3A` | Headlines, sidebar, kiosk hero |
| `ink-700` | `#1E3A5F` | Secondary dark surfaces |
| `slate-600` | `#475569` | Body text |
| `slate-400` | `#94A3B8` | Meta text, axis labels |
| `line` | `#E2E8F0` | 1px borders, dividers |
| `canvas` | `#F6F8FB` | App background |
| `surface` | `#FFFFFF` | Cards |
| `brand-500` | `#14B8A6` | Primary actions, focus ring, AI accent |
| `brand-600` | `#0D9488` | Primary hover |
| `ok` | `#10B981` (bg `#ECFDF5`) | Normal |
| `warn` | `#F59E0B` (bg `#FFFBEB`) | Busy, Medium severity |
| `danger` | `#F43F5E` (bg `#FFF1F2`) | Overloaded, High severity, SLA breach |
| `info` | `#6366F1` (bg `#EEF2FF`) | Low severity, Priority segment |
| `senior` | `#8B5CF6` (bg `#F5F3FF`) | Senior segment |

Chart palette (in order): `#14B8A6` footfall · `#CBD5E1` capacity · `#F43F5E` over-capacity gap · `#6366F1` secondary series.

## 3. Typography
- Font: **Inter** (Google Fonts), falling back to `ui-sans-serif, system-ui`. Numbers use `font-variant-numeric: tabular-nums`.
- Scale: Display 36/40 semibold (kiosk hero) · H1 24/32 semibold · H2 18/28 semibold · Body 14/22 · Meta 12/16 medium uppercase, tracking 0.06em (`.eyebrow`) · KPI value 30/36 semibold.
- Kiosk uses one step larger for everything (it's touch-first, read from 1 m away).

## 4. Space, shape, depth
- 8pt grid. Card padding 20px (`p-5`). Section gap 24px. Page padding 24–32px.
- Radius: cards 16px (`rounded-2xl`), controls 12px, pills full.
- Shadows: `shadow-card` = `0 1px 2px rgba(15,23,42,.04), 0 4px 16px rgba(15,23,42,.06)`. Hover: `shadow-lift`. No heavy shadows.
- Borders: 1px `line` on all cards. A coloured left border (3px) marks severity on alert cards.

## 5. Layout per screen

### Manager cockpit (`/manager`)
```
┌ Sidebar (ink-900, 240px): logo · nav (Cockpit / Kiosk / Staff) · branch card ─┐
│ Header: "Main Urban Branch · BR-04"  phase chip  modifier chips   clock      │
│ Scenario bar: segmented control (Normal · Salary Rush · EMI · Mid-Month ·     │
│               SME · Month-End · UPI Outage)                                   │
│ KPI row (5 StatTiles): Avg Wait · In Queue · Digital Deflections · Staff · SLA│
│ ┌ Counter heatmap (2/3) ─────────────┐ ┌ AI Recommendations (1/3) ─────────┐ │
│ │ CounterCard grid, status colour,   │ │ RecommendationCard stack, severity│ │
│ │ queue bar, wait, staff, reassign ▾ │ │ border, reason, Approve button    │ │
│ └────────────────────────────────────┘ └───────────────────────────────────┘ │
│ ┌ 4-hr Forecast chart (2/3) ─────────┐ ┌ Live token queue (1/3) ───────────┐ │
└──────────────────────────────────────────────────────────────────────────────┘
```
- The KPI tile for SLA breaches turns rose when it's above 0.
- When the manager approves a recommendation, the card collapses out, the affected counter cards flash (`animate-flash`) and the KPIs count to their new values.

### Guest kiosk (`/kiosk`)
- A full-height split screen. The left 40% is an ink-900 hero with a greeting, a live "current wait ~X min" and 4 quick-intent tiles (Mini statement, Cash, Loan, KYC). The right side is a white card holding the conversation.
- Input: a large 56px field with a teal send button. Segment picker as 3 big pills (Retail · Priority · Senior).
- **Deflected result:** a teal success card with a check icon, numbered steps and a QR placeholder, headed "Done in 15 seconds — no queue".
- **Token result:** a ticket-style card with a perforated edge, a large token number, the counter, the estimated wait, and a document checklist (✓ confirmed / ○ to verify / ⚠ missing).
- Loading: a typing indicator with 3 dots and the line "Checking bank SOP…".

### Staff HUD (`/staff`)
- Top: a role switcher (pill tabs with role icons) and the staff member's name.
- Reassignment alert: an amber full-width banner that slides down, with a bell icon that shakes once.
- "Now serving" hero card, then a queue list. Each token row has a segment badge, intent, wait timer, an expandable AI brief (sparkle icon) and a "Complete" button.
- Floor Greeter mode: a deflection script card plus a list of hot counters.

## 6. Components (in `ui.jsx`)
`Card`, `CardHeader`, `StatTile` (icon, label, AnimatedNumber value, delta), `StatusPill` (Normal/Busy/Overloaded), `SeverityBadge`, `SegmentBadge`, `RoleIcon`, `Button` (primary/secondary/ghost/danger, sizes sm/md/lg), `Chip`, `AIChip` ("AI" with a sparkle), `ProgressBar` (queue load), `Skeleton`, `EmptyState`, `TypingDots`, `AnimatedNumber`, `Stagger` (staggered entrance for children).

## 7. Iconography (lucide-react, 1.75 stroke, 18px; 24px on the kiosk)
Teller `Banknote` · CSO `UserCog` · Loan Officer `Landmark` · RM `Briefcase` · Floor Greeter `HandHelping`.
Normal `CheckCircle2` · Busy `Clock` · Overloaded `AlertTriangle`.
REASSIGN `ArrowLeftRight` · DEFLECT `Smartphone` · APPROVAL_BLOCK `ShieldCheck`.
KPIs: wait `Timer` · queue `Users` · deflected `Smartphone` · staff `UserCheck` · SLA `AlertOctagon`.
AI `Sparkles` · forecast `TrendingUp` · outage `WifiOff` · holiday `CalendarClock` · lunch `Coffee`.

## 8. Motion
| Name | Spec | Use |
|---|---|---|
| `rise` | 320ms, ease-out-expo, translateY 8px→0 and fade in | Card mount; stagger 50ms per child |
| `flash` | 900ms teal ring that fades out | A counter or KPI that just changed |
| `pulse-danger` | 2s soft rose glow, infinite | Overloaded counter only |
| `slide-down` | 280ms | Reassignment banner, toasts |
| `shake` | 400ms once | Bell icon on a new alert |
| Count-up | 600ms ease-out | Every KPI number |
| Hover | 150ms lift of −2px plus shadow-lift | Clickable cards |

Respect `prefers-reduced-motion`: all animations turn off.

## 9. Charts (Recharts)
- No vertical grid lines. Horizontal grid uses `#EEF2F7` dashed. Axis ticks are 12px `slate-400`, with no axis lines.
- Forecast chart: capacity as soft grey bars, predicted footfall as a teal area with a 2px line and a gradient fill, and a rose `ReferenceArea` shading 1:00–2:30 PM labelled "Lunch stagger".
- Tooltip: a white card with radius 12, shadow-card and tabular numbers.

## 10. States and copy
- **Loading:** skeleton shimmer, never a spinner on a full page.
- **Empty:** an icon plus one helpful line ("No alerts. The branch is flowing smoothly").
- **Error:** an inline rose card with a Retry button. Never a blank screen.
- **Copy:** short, human, with the action first. Times as "~11 min". Money as ₹25L.

## 11. Accessibility
- Text contrast ≥ 4.5:1. A 2px teal focus ring on every interactive element.
- Kiosk touch targets ≥ 48px.
- Status is never shown by colour alone: there's always an icon and a label.

## 12. Apply checklist (after the merge)
1. Import `src/design/theme.css` in `main.jsx` and add the Inter link to `index.html`.
2. Spread `tokens.js` into the `theme.extend` of `tailwind.config.js`.
3. Wrap the app in a shell with the sidebar nav. Restyle `ManagerDashboard`, `GuestKiosk` and `EmployeeHUD` with the `ui.jsx` primitives, keeping all data and API logic unchanged.
4. Apply the chart spec to the forecast chart.
5. Run `npm run build` and click through all 7 scenarios.
