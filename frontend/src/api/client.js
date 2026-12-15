const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const clone = (obj) => JSON.parse(JSON.stringify(obj));

const MOCK_SCENARIOS = {
  salary_rush: {
    timeline_phase: 'Days 1-5: Salary & Pension Surge',
    active_modifiers: ['Post-Holiday Spike'],
    digital_deflected_count: 27,
    counters: [
      { id: 'C-1', name: 'Counter 1', role: 'Teller', staff_name: 'Ravi Kumar', staff_id: 'EMP-01', queue_count: 8, avg_wait_mins: 19, status: 'Overloaded' },
      { id: 'C-2', name: 'Counter 2', role: 'CSO', staff_name: 'Priya Nair', staff_id: 'EMP-02', queue_count: 2, avg_wait_mins: 5, status: 'Normal' },
      { id: 'C-3', name: 'Counter 3', role: 'Loan Officer', staff_name: 'Arjun Mehta', staff_id: 'EMP-03', queue_count: 4, avg_wait_mins: 11, status: 'Busy' },
      { id: 'C-4', name: 'Counter 4', role: 'RM', staff_name: 'Sneha Rao', staff_id: 'EMP-04', queue_count: 2, avg_wait_mins: 6, status: 'Normal' },
      { id: 'C-5', name: 'Lobby Zone', role: 'Floor Greeter', staff_name: 'Vikram Das', staff_id: 'EMP-05', queue_count: 2, avg_wait_mins: 3, status: 'Normal' },
    ],
    tokens: [
      { token_id: 'T-101', guest_name: 'Suresh Reddy', segment: 'Retail', intent: 'Home Loan Inquiry', is_digital_eligible: false, assigned_counter: 'C-3', wait_mins: 12, status: 'Waiting', rag_staff_brief: 'Seeking ₹25L home loan; confirmed carrying PAN, Aadhaar & 6-mo salary slips.' },
      { token_id: 'T-102', guest_name: 'Lakshmi Devi', segment: 'Senior', intent: 'Pension & Cash Withdrawal', is_digital_eligible: false, assigned_counter: 'C-1', wait_mins: 18, status: 'Waiting', rag_staff_brief: 'Senior citizen pension cash withdrawal ₹35,000; carrying PPO & passbook.' },
      { token_id: 'T-103', guest_name: 'Rohan Verma', segment: 'Retail', intent: 'Bulk Salary Cash Deposit', is_digital_eligible: false, assigned_counter: 'C-1', wait_mins: 19, status: 'Waiting', rag_staff_brief: 'Cash deposit ₹85,000; PAN verified via Kiosk pre-check.' },
    ],
    recommendations: [
      { rec_id: 'REC-1', severity: 'High', title: 'Reassign Priya (CSO) to Teller C-2', reason: 'Days 1-5 Salary Surge caused Teller queue to exceed 8 guests (19m wait) while CSO load is low.', action_type: 'REASSIGN', staff_id: 'EMP-02', target_role: 'Teller', target_counter: 'C-2' },
    ],
  },
  normal: {
    timeline_phase: 'Days 11-20: Mid-Month Steady State',
    active_modifiers: [],
    digital_deflected_count: 31,
    counters: [
      { id: 'C-1', name: 'Counter 1', role: 'Teller', staff_name: 'Ravi Kumar', staff_id: 'EMP-01', queue_count: 3, avg_wait_mins: 7, status: 'Normal' },
      { id: 'C-2', name: 'Counter 2', role: 'CSO', staff_name: 'Priya Nair', staff_id: 'EMP-02', queue_count: 3, avg_wait_mins: 8, status: 'Normal' },
      { id: 'C-3', name: 'Counter 3', role: 'Loan Officer', staff_name: 'Arjun Mehta', staff_id: 'EMP-03', queue_count: 2, avg_wait_mins: 9, status: 'Normal' },
      { id: 'C-4', name: 'Counter 4', role: 'RM', staff_name: 'Sneha Rao', staff_id: 'EMP-04', queue_count: 2, avg_wait_mins: 6, status: 'Normal' },
      { id: 'C-5', name: 'Lobby Zone', role: 'Floor Greeter', staff_name: 'Vikram Das', staff_id: 'EMP-05', queue_count: 1, avg_wait_mins: 2, status: 'Normal' },
    ],
    tokens: [
      { token_id: 'T-201', guest_name: 'Kiran Patel', segment: 'Retail', intent: 'KYC Update', is_digital_eligible: false, assigned_counter: 'C-2', wait_mins: 7, status: 'Waiting', rag_staff_brief: 'Address KYC update; carrying original Aadhaar & PAN.' },
    ],
    recommendations: [],
  },
  emi_cycle: {
    timeline_phase: 'Days 6-10: EMI, Rent & Bill Cycle',
    active_modifiers: ['NACH Clearing Surge'],
    digital_deflected_count: 24,
    counters: [
      { id: 'C-1', name: 'Counter 1', role: 'Teller', staff_name: 'Ravi Kumar', staff_id: 'EMP-01', queue_count: 2, avg_wait_mins: 5, status: 'Normal' },
      { id: 'C-2', name: 'Counter 2', role: 'CSO', staff_name: 'Priya Nair', staff_id: 'EMP-02', queue_count: 9, avg_wait_mins: 21, status: 'Overloaded' },
      { id: 'C-3', name: 'Counter 3', role: 'Loan Officer', staff_name: 'Arjun Mehta', staff_id: 'EMP-03', queue_count: 4, avg_wait_mins: 12, status: 'Busy' },
      { id: 'C-4', name: 'Counter 4', role: 'RM', staff_name: 'Sneha Rao', staff_id: 'EMP-04', queue_count: 2, avg_wait_mins: 6, status: 'Normal' },
      { id: 'C-5', name: 'Lobby Zone', role: 'Floor Greeter', staff_name: 'Vikram Das', staff_id: 'EMP-05', queue_count: 2, avg_wait_mins: 3, status: 'Normal' },
    ],
    tokens: [
      { token_id: 'T-301', guest_name: 'Amitabh Joshi', segment: 'Retail', intent: 'Failed EMI Auto-Debit Dispute', is_digital_eligible: false, assigned_counter: 'C-2', wait_mins: 20, status: 'Waiting', rag_staff_brief: 'NACH EMI bounce clarification; carrying loan ID & SMS bounce alert.' },
    ],
    recommendations: [
      { rec_id: 'REC-1', severity: 'High', title: 'Reassign Ravi (Teller) to CSO C-2', reason: 'Days 6-10 EMI & Bill Cycle overloaded CSO Counter 2 (21m wait) while Teller C-1 is idle.', action_type: 'REASSIGN', staff_id: 'EMP-01', target_role: 'CSO', target_counter: 'C-2' },
    ],
  },
  mid_month: {
    timeline_phase: 'Days 11-20: Mid-Month Advisory Wave',
    active_modifiers: ['Lunch-Hour Stagger'],
    digital_deflected_count: 29,
    counters: [
      { id: 'C-1', name: 'Counter 1', role: 'Teller', staff_name: 'Ravi Kumar', staff_id: 'EMP-01', queue_count: 2, avg_wait_mins: 5, status: 'Normal' },
      { id: 'C-2', name: 'Counter 2', role: 'CSO', staff_name: 'Priya Nair', staff_id: 'EMP-02', queue_count: 3, avg_wait_mins: 7, status: 'Normal' },
      { id: 'C-3', name: 'Counter 3', role: 'Loan Officer', staff_name: 'Arjun Mehta', staff_id: 'EMP-03', queue_count: 7, avg_wait_mins: 24, status: 'Overloaded' },
      { id: 'C-4', name: 'Counter 4', role: 'RM', staff_name: 'Sneha Rao', staff_id: 'EMP-04', queue_count: 2, avg_wait_mins: 7, status: 'Normal' },
      { id: 'C-5', name: 'Lobby Zone', role: 'Floor Greeter', staff_name: 'Vikram Das', staff_id: 'EMP-05', queue_count: 2, avg_wait_mins: 3, status: 'Normal' },
    ],
    tokens: [
      { token_id: 'T-401', guest_name: 'Suresh Reddy', segment: 'Retail', intent: 'Home Loan Consultation', is_digital_eligible: false, assigned_counter: 'C-3', wait_mins: 22, status: 'Waiting', rag_staff_brief: '₹40L Home Loan sanction review; PAN, Aadhaar & 6-mo payslips verified.' },
    ],
    recommendations: [
      { rec_id: 'REC-1', severity: 'High', title: 'Reassign Sneha (RM) to Loan Officer C-3', reason: 'Mid-Month Advisory Wave pushed Loan Desk C-3 to 24m wait during Lunch-Hour Stagger.', action_type: 'REASSIGN', staff_id: 'EMP-04', target_role: 'Loan Officer', target_counter: 'C-3' },
    ],
  },
  sme_cycle: {
    timeline_phase: 'Days 21-25: SME & Commercial Pre-Closing',
    active_modifiers: ['Dual-Authorization Bottleneck'],
    digital_deflected_count: 22,
    counters: [
      { id: 'C-1', name: 'Counter 1', role: 'Teller', staff_name: 'Ravi Kumar', staff_id: 'EMP-01', queue_count: 4, avg_wait_mins: 10, status: 'Busy' },
      { id: 'C-2', name: 'Counter 2', role: 'CSO', staff_name: 'Priya Nair', staff_id: 'EMP-02', queue_count: 2, avg_wait_mins: 6, status: 'Normal' },
      { id: 'C-3', name: 'Counter 3', role: 'Loan Officer', staff_name: 'Arjun Mehta', staff_id: 'EMP-03', queue_count: 3, avg_wait_mins: 9, status: 'Normal' },
      { id: 'C-4', name: 'Counter 4', role: 'RM', staff_name: 'Sneha Rao', staff_id: 'EMP-04', queue_count: 7, avg_wait_mins: 20, status: 'Overloaded' },
      { id: 'C-5', name: 'Lobby Zone', role: 'Floor Greeter', staff_name: 'Vikram Das', staff_id: 'EMP-05', queue_count: 2, avg_wait_mins: 3, status: 'Normal' },
    ],
    tokens: [
      { token_id: 'T-501', guest_name: 'Apex Logistics Pvt Ltd', segment: 'Priority', intent: 'Vendor GST & Payroll RTGS', is_digital_eligible: false, assigned_counter: 'C-4', wait_mins: 19, status: 'Waiting', rag_staff_brief: 'SME batch settlement ₹18.5L; GST & dual-auth board letter verified.' },
    ],
    recommendations: [
      { rec_id: 'REC-1', severity: 'High', title: 'Reassign Arjun (Loan Officer) to RM C-4', reason: 'SME Pre-Closing overloaded Corporate/RM desk C-4 (20m wait).', action_type: 'REASSIGN', staff_id: 'EMP-03', target_role: 'RM', target_counter: 'C-4' },
    ],
  },
  month_end: {
    timeline_phase: 'Days 26-31: Month-End Closing & Target Rush',
    active_modifiers: ['Lunch-Hour Stagger', 'Post-Holiday Spike'],
    digital_deflected_count: 35,
    counters: [
      { id: 'C-1', name: 'Counter 1', role: 'Teller', staff_name: 'Ravi Kumar', staff_id: 'EMP-01', queue_count: 9, avg_wait_mins: 22, status: 'Overloaded' },
      { id: 'C-2', name: 'Counter 2', role: 'CSO', staff_name: 'Priya Nair', staff_id: 'EMP-02', queue_count: 6, avg_wait_mins: 16, status: 'Overloaded' },
      { id: 'C-3', name: 'Counter 3', role: 'Loan Officer', staff_name: 'Arjun Mehta', staff_id: 'EMP-03', queue_count: 6, avg_wait_mins: 18, status: 'Overloaded' },
      { id: 'C-4', name: 'Counter 4', role: 'RM', staff_name: 'Sneha Rao', staff_id: 'EMP-04', queue_count: 4, avg_wait_mins: 12, status: 'Busy' },
      { id: 'C-5', name: 'Lobby Zone', role: 'Floor Greeter', staff_name: 'Vikram Das', staff_id: 'EMP-05', queue_count: 3, avg_wait_mins: 4, status: 'Normal' },
    ],
    tokens: [
      { token_id: 'T-601', guest_name: 'Bharat Traders', segment: 'Priority', intent: 'Commercial Closing Deposit', is_digital_eligible: false, assigned_counter: 'C-1', wait_mins: 21, status: 'Waiting', rag_staff_brief: 'Month-end cash deposit ₹2.4L; PAN & commercial challan verified.' },
    ],
    recommendations: [
      { rec_id: 'REC-1', severity: 'High', title: 'Enforce Strict Digital Deflection & Reassign CSO Overflow', reason: 'Month-End Target Rush is overloading Tellers, CSOs, and Loan Desks simultaneously.', action_type: 'DEFLECT', staff_id: 'EMP-05', target_role: 'Floor Greeter', target_counter: 'C-5' },
    ],
  },
};

const DEFAULT_ROSTER = [
  { staff_id: 'EMP-01', name: 'Ravi Kumar', primary_role: 'Teller', current_role: 'Teller', assigned_counter: 'C-1', skills: ['Teller', 'CSO'] },
  { staff_id: 'EMP-02', name: 'Priya Nair', primary_role: 'CSO', current_role: 'CSO', assigned_counter: 'C-2', skills: ['CSO', 'Teller', 'Loan Officer'] },
  { staff_id: 'EMP-03', name: 'Arjun Mehta', primary_role: 'Loan Officer', current_role: 'Loan Officer', assigned_counter: 'C-3', skills: ['Loan Officer', 'RM'] },
  { staff_id: 'EMP-04', name: 'Sneha Rao', primary_role: 'RM', current_role: 'RM', assigned_counter: 'C-4', skills: ['RM', 'Loan Officer'] },
  { staff_id: 'EMP-05', name: 'Vikram Das', primary_role: 'Floor Greeter', current_role: 'Floor Greeter', assigned_counter: 'C-5', skills: ['Floor Greeter', 'CSO'] },
];

function buildMockState(scenario = 'salary_rush') {
  const preset = clone(MOCK_SCENARIOS[scenario] || MOCK_SCENARIOS.salary_rush);
  const totalQueue = preset.counters.reduce((sum, c) => sum + c.queue_count, 0);
  const avgWait = Math.round(preset.counters.reduce((sum, c) => sum + c.avg_wait_mins, 0) / preset.counters.length);
  const slaBreaches = preset.counters.filter((c) => c.avg_wait_mins >= 15).length;

  return {
    branch_info: { branch_id: 'BR-04', branch_name: 'Main Urban Branch', current_time: '11:30 AM' },
    timeline_phase: preset.timeline_phase,
    active_modifiers: preset.active_modifiers,
    kpis: {
      avg_wait_mins: avgWait,
      total_in_queue: totalQueue,
      digital_deflected_count: preset.digital_deflected_count,
      active_staff_count: DEFAULT_ROSTER.length,
      sla_breach_count: slaBreaches,
    },
    counters: preset.counters,
    staff_roster: clone(DEFAULT_ROSTER),
    tokens: preset.tokens,
    recommendations: preset.recommendations,
    forecast_4hr: [
      { time_slot: '12:00 PM', predicted_footfall: 28 + Math.round(totalQueue * 0.3), baseline_capacity: 24 },
      { time_slot: '01:00 PM', predicted_footfall: 34 + Math.round(totalQueue * 0.3), baseline_capacity: 17 },
      { time_slot: '02:00 PM', predicted_footfall: 30 + Math.round(totalQueue * 0.25), baseline_capacity: 22 },
      { time_slot: '03:00 PM', predicted_footfall: 22 + Math.round(totalQueue * 0.2), baseline_capacity: 24 },
    ],
  };
}

let mockState = buildMockState('salary_rush');
let mockTokenSeq = 800;
let isOfflineFallback = false;

export function getConnectionMode() {
  return isOfflineFallback ? 'offline-mock' : 'live-backend';
}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
      ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    isOfflineFallback = false;
    return await res.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getState() {
  try {
    return await request('/state');
  } catch {
    isOfflineFallback = true;
    return clone(mockState);
  }
}

export async function simulateScenario(scenario) {
  try {
    return await request(`/simulate/${scenario}`, { method: 'POST' });
  } catch {
    isOfflineFallback = true;
    mockState = buildMockState(scenario);
    return clone(mockState);
  }
}

export async function askKiosk({ query, guest_name = 'Walk-in Guest', segment = 'Retail' }) {
  try {
    return await request('/kiosk/ask', {
      method: 'POST',
      body: JSON.stringify({ query, guest_name, segment }),
    });
  } catch {
    isOfflineFallback = true;
    const q = (query || '').toLowerCase();
    const isDigital = ['balance', 'mini', 'statement', 'passbook', 'pin', 'upi'].some((kw) => q.includes(kw));

    if (isDigital) {
      mockState.kpis.digital_deflected_count += 1;
      return {
        reply_text: 'You can complete this in under 30 seconds via Mobile Banking or the Self-Service Lobby Kiosk—no counter queue needed!',
        is_digital_eligible: true,
        redirect_channel: 'Mobile Banking App / Self-Service ATM',
        redirect_steps: [
          'Open the Bank Mobile App or scan the QR code below.',
          'Select Accounts -> Mini Statement / Passbook / Services.',
          'Complete instantly with MPIN or OTP.',
        ],
        token_assigned: null,
      };
    }

    mockTokenSeq += 1;
    const targetCounter = q.includes('loan') ? 'C-3' : q.includes('sme') || q.includes('fd') ? 'C-4' : q.includes('cash') ? 'C-1' : 'C-2';
    const counter = mockState.counters.find((c) => c.id === targetCounter) || mockState.counters[0];
    counter.queue_count += 1;
    counter.avg_wait_mins += 2;
    const token = {
      token_id: `T-${mockTokenSeq}`,
      guest_name,
      segment,
      intent: q.includes('loan') ? 'Loan Consultation' : q.includes('cash') ? 'Cash Transaction' : 'Branch Service Request',
      is_digital_eligible: false,
      assigned_counter: counter.id,
      wait_mins: counter.avg_wait_mins,
      status: 'Waiting',
      rag_staff_brief: `${segment} guest ${guest_name}: "${query}". Advised to keep PAN & Aadhaar ready.`,
    };
    mockState.tokens.unshift(token);
    mockState.kpis.total_in_queue += 1;

    return {
      reply_text: `Issued Smart Token ${token.token_id} for ${counter.name} (${counter.role}).`,
      is_digital_eligible: false,
      redirect_channel: `${counter.name} (${counter.role})`,
      redirect_steps: [
        `Proceed to ${counter.name}.`,
        'Keep original PAN and Aadhaar ready for quick verification.',
        `Estimated wait time: ${token.wait_mins} minutes.`,
      ],
      token_assigned: token,
    };
  }
}

export async function reassignStaff({ staff_id, new_role, new_counter, rec_id = null }) {
  try {
    return await request('/staff/reassign', {
      method: 'POST',
      body: JSON.stringify({ staff_id, new_role, new_counter, rec_id }),
    });
  } catch {
    isOfflineFallback = true;
    const staff = mockState.staff_roster.find((s) => s.staff_id === staff_id);
    const target = mockState.counters.find((c) => c.id === new_counter);
    if (staff && target) {
      staff.current_role = new_role;
      staff.assigned_counter = new_counter;
      target.queue_count = Math.max(1, Math.floor(target.queue_count / 2));
      target.avg_wait_mins = Math.max(4, Math.round(target.avg_wait_mins * 0.55));
      target.status = target.avg_wait_mins >= 15 ? 'Overloaded' : target.avg_wait_mins >= 10 ? 'Busy' : 'Normal';
    }
    if (rec_id) {
      mockState.recommendations = mockState.recommendations.filter((r) => r.rec_id !== rec_id);
    }
    mockState.kpis.total_in_queue = mockState.counters.reduce((s, c) => s + c.queue_count, 0);
    mockState.kpis.avg_wait_mins = Math.round(mockState.counters.reduce((s, c) => s + c.avg_wait_mins, 0) / mockState.counters.length);
    mockState.kpis.sla_breach_count = mockState.counters.filter((c) => c.avg_wait_mins >= 15).length;
    return clone(mockState);
  }
}

export async function completeToken({ token_id }) {
  try {
    return await request('/token/complete', {
      method: 'POST',
      body: JSON.stringify({ token_id }),
    });
  } catch {
    isOfflineFallback = true;
    const token = mockState.tokens.find((t) => t.token_id === token_id);
    if (token && token.status !== 'Completed') {
      token.status = 'Completed';
      const counter = mockState.counters.find((c) => c.id === token.assigned_counter);
      if (counter) {
        counter.queue_count = Math.max(0, counter.queue_count - 1);
        counter.avg_wait_mins = Math.max(2, counter.avg_wait_mins - 2);
        counter.status = counter.avg_wait_mins >= 15 ? 'Overloaded' : counter.avg_wait_mins >= 10 ? 'Busy' : 'Normal';
      }
      mockState.kpis.total_in_queue = mockState.counters.reduce((s, c) => s + c.queue_count, 0);
    }
    return clone(mockState);
  }
}
