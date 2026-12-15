import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { getServiceMinutes } from './serviceTimes';

const STORAGE_KEY = 'branchpulse_shared_live_state_v1';
const CHANNEL_NAME = 'branchpulse_shared_sync';

export function deriveLoadStatus(queueCount) {
  if (queueCount >= 6) return 'Overloaded';
  if (queueCount >= 4) return 'Busy';
  return 'Normal';
}

export function sortTokensByPriority(tokens = []) {
  const rank = (seg) => (seg === 'Senior' || seg === 'Priority' ? 0 : 1);
  return [...tokens].sort((a, b) => {
    const rDiff = rank(a.segment) - rank(b.segment);
    if (rDiff !== 0) return rDiff;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

export function getNowServingRemainingMins(nowServingToken, nowMs = Date.now()) {
  if (!nowServingToken) return 0;
  const elapsedMins = Math.max(0, (nowMs - (nowServingToken.startedAt || nowMs)) / 60000);
  return Math.max(0, (nowServingToken.serviceMins || 0) - elapsedMins);
}

export function waitFor(token, counter, nowServingForCounter = null, nowMs = Date.now()) {
  if (!token || !counter) return 0;
  const sorted = sortTokensByPriority(counter.tokens);
  const idx = sorted.findIndex((t) => t.id === token.id);
  const tokensAhead = idx >= 0 ? sorted.slice(0, idx) : sorted;
  const aheadSum = tokensAhead.reduce((sum, t) => sum + (t.serviceMins || 0), 0);
  const servingRem = getNowServingRemainingMins(nowServingForCounter, nowMs);
  return aheadSum + servingRem;
}

export function totalFor(token, counter, nowServingForCounter = null, nowMs = Date.now()) {
  if (!token || !counter) return 0;
  return waitFor(token, counter, nowServingForCounter, nowMs) + (token.serviceMins || 0);
}

export function queueClearTime(counter) {
  if (!counter) return 0;
  return (counter.tokens || []).reduce((sum, t) => sum + (t.serviceMins || 0), 0);
}

export function totalPendingWork(counters = []) {
  return counters.reduce((sum, c) => sum + queueClearTime(c), 0);
}

export function formatClockTime(timestampMs) {
  return new Date(timestampMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function expectedFinishTime(token, counter, nowServingForCounter = null, nowMs = Date.now()) {
  const totalMins = totalFor(token, counter, nowServingForCounter, nowMs);
  return formatClockTime(nowMs + totalMins * 60000);
}

export function expectedServeTime(token, counter, nowServingForCounter = null, nowMs = Date.now()) {
  const waitMins = waitFor(token, counter, nowServingForCounter, nowMs);
  return formatClockTime(nowMs + waitMins * 60000);
}

export function fastTrackSavedMins(token, counter) {
  if (!token || !counter) return 0;
  if (token.segment !== 'Priority' && token.segment !== 'Senior') return 0;
  const sorted = sortTokensByPriority(counter.tokens);
  const idx = sorted.findIndex((t) => t.id === token.id);
  const behind = idx >= 0 ? sorted.slice(idx + 1) : [];
  const retailBehindSum = behind
    .filter((t) => t.segment === 'Retail')
    .reduce((sum, t) => sum + (t.serviceMins || 0), 0);
  return Math.round(retailBehindSum);
}

function makeSeedToken(id, name, segment, service, serviceMins, createdAt, ragStaffBrief) {
  return {
    id,
    name,
    segment,
    service,
    serviceMins,
    createdAt,
    ragStaffBrief:
      ragStaffBrief || `${segment} guest ${name}: "${service}". Verified documents ready.`,
  };
}

export function createInitialBranchStoreState() {
  const baseTime = 1734247800000; // fixed deterministic seed epoch for initial order
  const c1Avg = 17 / 7;
  const c2Avg = 5 / 2;
  const c3Avg = 11 / 4;
  const c4Avg = 3;
  const c5Avg = 1.5;

  const counters = [
    {
      id: 'C-1',
      name: 'Counter 1',
      role: 'Teller',
      staff: 'Ravi Kumar',
      staffId: 'EMP-01',
      status: 'available',
      avgServiceMins: c1Avg,
      tokens: sortTokensByPriority([
        makeSeedToken(
          'T-102',
          'Lakshmi Devi',
          'Senior',
          'Pension & Cash Withdrawal',
          c1Avg,
          baseTime + 1000,
          'Senior citizen pension cash withdrawal ₹35,000; carrying PPO & passbook.'
        ),
        makeSeedToken(
          'T-103',
          'Rohan Verma',
          'Retail',
          'Bulk Salary Cash Deposit',
          c1Avg,
          baseTime + 2000,
          'Cash deposit ₹85,000; PAN verified via Kiosk pre-check.'
        ),
        makeSeedToken('T-105', 'Deepak Joshi', 'Retail', 'Withdraw ₹60,000 cash', c1Avg, baseTime + 3000),
        makeSeedToken('T-106', 'Nisha Gupta', 'Retail', 'Cash Deposit', c1Avg, baseTime + 4000),
        makeSeedToken('T-107', 'Arvind Nair', 'Retail', 'Salary Payout Withdrawal', c1Avg, baseTime + 5000),
        makeSeedToken('T-108', 'Kavita Sharma', 'Retail', 'Cash Withdrawal', c1Avg, baseTime + 6000),
        makeSeedToken('T-109', 'Manoj Tiwari', 'Retail', 'Teller Cash Deposit', c1Avg, baseTime + 7000),
      ]),
    },
    {
      id: 'C-2',
      name: 'Counter 2',
      role: 'CSO',
      staff: 'Priya Nair',
      staffId: 'EMP-02',
      status: 'available',
      avgServiceMins: c2Avg,
      tokens: sortTokensByPriority([
        makeSeedToken(
          'T-201',
          'Kiran Patel',
          'Retail',
          'KYC Update',
          c2Avg,
          baseTime + 1000,
          'Address KYC update; carrying original Aadhaar & PAN.'
        ),
        makeSeedToken(
          'T-202',
          'Neha Kapoor',
          'Retail',
          'Failed EMI auto-debit dispute',
          c2Avg,
          baseTime + 2000,
          'NACH EMI bounce clarification; carrying loan ID & SMS bounce alert.'
        ),
      ]),
    },
    {
      id: 'C-3',
      name: 'Counter 3',
      role: 'Loan Officer',
      staff: 'Arjun Mehta',
      staffId: 'EMP-03',
      status: 'available',
      avgServiceMins: c3Avg,
      tokens: sortTokensByPriority([
        makeSeedToken(
          'T-101',
          'Suresh Reddy',
          'Retail',
          'Apply for ₹25L home loan',
          c3Avg,
          baseTime + 1000,
          'Seeking ₹25L home loan; confirmed carrying PAN, Aadhaar & 6-mo salary slips.'
        ),
        makeSeedToken('T-302', 'Pooja Kulkarni', 'Retail', 'Education Loan Inquiry', c3Avg, baseTime + 2000),
        makeSeedToken('T-303', 'Vikash Sinha', 'Retail', 'Personal Loan Eligibility', c3Avg, baseTime + 3000),
        makeSeedToken('T-304', 'Ritu Bansal', 'Retail', 'Mortgage Document Check', c3Avg, baseTime + 4000),
      ]),
    },
    {
      id: 'C-4',
      name: 'Counter 4',
      role: 'RM',
      staff: 'Sneha Rao',
      staffId: 'EMP-04',
      status: 'available',
      avgServiceMins: c4Avg,
      tokens: sortTokensByPriority([
        makeSeedToken(
          'T-104',
          'Meera Iyer',
          'Priority',
          'FD Renewal & Wealth Review',
          c4Avg,
          baseTime + 1000,
          'Priority client renewing ₹12L FD; requested senior-rate comparison.'
        ),
        makeSeedToken(
          'T-402',
          'Apex Logistics',
          'Retail',
          'SME vendor GST RTGS',
          c4Avg,
          baseTime + 2000,
          'SME batch settlement; GST & dual-auth board letter verified.'
        ),
      ]),
    },
    {
      id: 'C-5',
      name: 'Lobby Zone',
      role: 'Floor Greeter',
      staff: 'Vikram Das',
      staffId: 'EMP-05',
      status: 'available',
      avgServiceMins: c5Avg,
      tokens: sortTokensByPriority([
        makeSeedToken(
          'T-501',
          'Harish Rao',
          'Retail',
          'Lobby Kiosk Assistance',
          c5Avg,
          baseTime + 1000,
          'Guided visitor seeking quick passbook kiosk & ATM PIN assistance.'
        ),
        makeSeedToken(
          'T-502',
          'Sunita Verma',
          'Retail',
          'Mobile Banking Onboarding',
          c5Avg,
          baseTime + 2000,
          'Assisted walk-in setting up Mobile Banking app.'
        ),
      ]),
    },
  ];

  return {
    counters,
    deflectedToday: 28,
    servedToday: 0,
    alerts: [],
    nowServing: {
      'C-1': null,
      'C-2': null,
      'C-3': null,
      'C-4': null,
      'C-5': null,
    },
    skippedLog: [],
    nextTokenSeq: 510,
    lastRoutedTokenId: null,
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.counters) && parsed.counters.length > 0) {
        return {
          ...createInitialBranchStoreState(),
          ...parsed,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return createInitialBranchStoreState();
}

export function chooseBestAvailableCounter(counters = [], preferredRole = 'CSO') {
  const available = counters.filter((c) => c.status === 'available');
  if (available.length === 0) return null;

  const matchingRole = available.filter((c) => c.role === preferredRole);
  if (matchingRole.length > 0) {
    return [...matchingRole].sort(
      (a, b) => a.tokens.length - b.tokens.length || queueClearTime(a) - queueClearTime(b)
    )[0];
  }

  const nonGreeter = available.filter((c) => c.role !== 'Floor Greeter');
  const pool = nonGreeter.length > 0 ? nonGreeter : available;
  return [...pool].sort(
    (a, b) => a.tokens.length - b.tokens.length || queueClearTime(a) - queueClearTime(b)
  )[0];
}

export function computeOverloadSuggestion(counters = [], nowServing = {}, nowMs = Date.now()) {
  const overloaded = counters
    .filter((c) => deriveLoadStatus(c.tokens.length) === 'Overloaded')
    .sort((a, b) => b.tokens.length - a.tokens.length)[0];
  if (!overloaded) return null;

  const candidates = counters.filter(
    (c) => c.id !== overloaded.id && c.status === 'available'
  );
  if (candidates.length === 0) return null;

  const lowest = [...candidates].sort(
    (a, b) => a.tokens.length - b.tokens.length || queueClearTime(a) - queueClearTime(b)
  )[0];

  if (lowest.tokens.length >= overloaded.tokens.length - 1) return null;

  const transferCount = Math.max(
    1,
    Math.min(3, Math.floor((overloaded.tokens.length - lowest.tokens.length) / 2))
  );

  // Estimate saved minutes from shifting `transferCount` trailing guests to the lower-load counter
  const sortedOver = sortTokensByPriority(overloaded.tokens);
  const movedSlice = sortedOver.slice(-transferCount);
  const currentLastWait =
    movedSlice.length > 0
      ? waitFor(movedSlice[0], overloaded, nowServing[overloaded.id], nowMs)
      : queueClearTime(overloaded);
  const targetCurrentWait =
    queueClearTime(lowest) + getNowServingRemainingMins(nowServing[lowest.id], nowMs);
  const savesMins = Math.max(1, Math.round(currentLastWait - targetCurrentWait));

  return {
    fromCounterId: overloaded.id,
    fromCounterName: overloaded.name,
    toCounterId: lowest.id,
    toCounterName: lowest.name,
    count: transferCount,
    savesMins,
  };
}

function branchReducer(state, action) {
  switch (action.type) {
    case 'SYNC_EXTERNAL': {
      if (!action.payload || !Array.isArray(action.payload.counters)) return state;
      return action.payload;
    }

    case 'INCREMENT_DEFLECTED': {
      return {
        ...state,
        deflectedToday: (state.deflectedToday || 0) + 1,
      };
    }

    case 'ROUTE_KIOSK_COUNTER': {
      const { name, segment, service, ragStaffBrief, preferredRole, forcedTokenId } = action.payload;
      const target = chooseBestAvailableCounter(state.counters, preferredRole);
      if (!target) return state;

      const tokenId = forcedTokenId || `T-${state.nextTokenSeq}`;
      const serviceMins = getServiceMinutes(service, target.avgServiceMins);
      const newToken = makeSeedToken(
        tokenId,
        name || 'Walk-in Guest',
        segment || 'Retail',
        service || 'Branch Service',
        serviceMins,
        Date.now(),
        ragStaffBrief
      );

      const counters = state.counters.map((c) =>
        c.id === target.id
          ? { ...c, tokens: sortTokensByPriority([...c.tokens, newToken]) }
          : c
      );

      return {
        ...state,
        counters,
        nextTokenSeq: forcedTokenId ? state.nextTokenSeq : state.nextTokenSeq + 1,
        lastRoutedTokenId: tokenId,
      };
    }

    case 'SET_COUNTER_QUEUE_COUNT': {
      const { counterId, count } = action.payload;
      const targetCount = Math.max(0, Math.min(50, Math.round(Number(count) || 0)));
      let seq = state.nextTokenSeq;

      const counters = state.counters.map((c) => {
        if (c.id !== counterId) return c;
        const current = [...c.tokens];
        if (targetCount > current.length) {
          const toAdd = targetCount - current.length;
          for (let i = 0; i < toAdd; i += 1) {
            const id = `T-${seq++}`;
            current.push(
              makeSeedToken(
                id,
                'Walk-in',
                'Retail',
                'Walk-in',
                c.avgServiceMins,
                Date.now() + i,
                `Walk-in guest at ${c.name} (${c.role}).`
              )
            );
          }
          return { ...c, tokens: sortTokensByPriority(current) };
        }
        if (targetCount < current.length) {
          return { ...c, tokens: current.slice(0, targetCount) };
        }
        return c;
      });

      return {
        ...state,
        counters,
        nextTokenSeq: seq,
      };
    }

    case 'CALL_NEXT': {
      const { counterId } = action.payload;
      const counter = state.counters.find((c) => c.id === counterId);
      if (!counter || counter.tokens.length === 0) return state;

      const sorted = sortTokensByPriority(counter.tokens);
      const nextTok = sorted[0];
      const remaining = sorted.slice(1);

      return {
        ...state,
        counters: state.counters.map((c) =>
          c.id === counterId ? { ...c, tokens: remaining } : c
        ),
        nowServing: {
          ...state.nowServing,
          [counterId]: { ...nextTok, startedAt: Date.now() },
        },
        servedToday: (state.servedToday || 0) + 1,
      };
    }

    case 'COMPLETE_NOW_SERVING': {
      const { counterId } = action.payload;
      if (!state.nowServing?.[counterId]) return state;
      return {
        ...state,
        nowServing: {
          ...state.nowServing,
          [counterId]: null,
        },
      };
    }

    case 'SKIP_NOW_SERVING': {
      const { counterId } = action.payload;
      const current = state.nowServing?.[counterId];
      if (!current) return state;
      return {
        ...state,
        nowServing: {
          ...state.nowServing,
          [counterId]: null,
        },
        skippedLog: [
          {
            id: current.id,
            guestName: current.name,
            service: current.service,
            counterId,
            skippedAt: Date.now(),
          },
          ...(state.skippedLog || []).slice(0, 19),
        ],
      };
    }

    case 'SERVE_TOKEN': {
      const { counterId, tokenId } = action.payload;
      const counter = state.counters.find((c) => c.id === counterId);
      if (!counter) return state;
      const targetTok = counter.tokens.find((t) => t.id === tokenId);
      if (!targetTok) return state;

      return {
        ...state,
        counters: state.counters.map((c) =>
          c.id === counterId
            ? { ...c, tokens: c.tokens.filter((t) => t.id !== tokenId) }
            : c
        ),
        nowServing: {
          ...state.nowServing,
          [counterId]: { ...targetTok, startedAt: Date.now() },
        },
        servedToday: (state.servedToday || 0) + 1,
      };
    }

    case 'TRANSFER_TOKEN': {
      const { fromCounterId, toCounterId, tokenId } = action.payload;
      if (fromCounterId === toCounterId) return state;
      const fromCounter = state.counters.find((c) => c.id === fromCounterId);
      const moving = fromCounter?.tokens.find((t) => t.id === tokenId);
      if (!moving) return state;

      return {
        ...state,
        counters: state.counters.map((c) => {
          if (c.id === fromCounterId) {
            return { ...c, tokens: c.tokens.filter((t) => t.id !== tokenId) };
          }
          if (c.id === toCounterId) {
            return { ...c, tokens: sortTokensByPriority([...c.tokens, moving]) };
          }
          return c;
        }),
      };
    }

    case 'REMOVE_TOKEN': {
      const { counterId, tokenId } = action.payload;
      return {
        ...state,
        counters: state.counters.map((c) =>
          c.id === counterId
            ? { ...c, tokens: c.tokens.filter((t) => t.id !== tokenId) }
            : c
        ),
      };
    }

    case 'ADD_WALKIN': {
      const { counterId, name, segment, service } = action.payload;
      const target = state.counters.find((c) => c.id === counterId);
      if (!target) return state;

      const tokenId = `T-${state.nextTokenSeq}`;
      const serviceMins = getServiceMinutes(service, target.avgServiceMins);
      const tok = makeSeedToken(
        tokenId,
        (name || '').trim() || 'Walk-in',
        segment || 'Retail',
        service || 'Walk-in',
        serviceMins,
        Date.now()
      );

      return {
        ...state,
        counters: state.counters.map((c) =>
          c.id === counterId
            ? { ...c, tokens: sortTokensByPriority([...c.tokens, tok]) }
            : c
        ),
        nextTokenSeq: state.nextTokenSeq + 1,
      };
    }

    case 'SET_COUNTER_STATUS': {
      const { counterId, status } = action.payload;
      return {
        ...state,
        counters: state.counters.map((c) =>
          c.id === counterId ? { ...c, status } : c
        ),
      };
    }

    case 'APPLY_OVERLOAD_TRANSFER': {
      const { fromCounterId, toCounterId, count } = action.payload;
      const fromCounter = state.counters.find((c) => c.id === fromCounterId);
      const toCounter = state.counters.find((c) => c.id === toCounterId);
      if (!fromCounter || !toCounter || fromCounter.id === toCounter.id) return state;

      const sortedFrom = sortTokensByPriority(fromCounter.tokens);
      const moved = sortedFrom.slice(-count);
      const movedIds = new Set(moved.map((t) => t.id));

      return {
        ...state,
        counters: state.counters.map((c) => {
          if (c.id === fromCounterId) {
            return { ...c, tokens: c.tokens.filter((t) => !movedIds.has(t.id)) };
          }
          if (c.id === toCounterId) {
            return { ...c, tokens: sortTokensByPriority([...c.tokens, ...moved]) };
          }
          return c;
        }),
      };
    }

    case 'ADD_ALERT': {
      const { counterId, counterName, staffName, role, message } = action.payload;
      const alert = {
        id: `ALT-${Date.now()}`,
        counterId,
        counterName,
        staffName,
        role,
        message:
          message ||
          `${staffName} (${role} at ${counterName}) requested immediate manager assistance.`,
        createdAt: formatClockTime(Date.now()),
      };
      return {
        ...state,
        alerts: [alert, ...(state.alerts || [])],
      };
    }

    case 'DISMISS_ALERT': {
      const { alertId } = action.payload;
      return {
        ...state,
        alerts: (state.alerts || []).filter((a) => a.id !== alertId),
      };
    }

    case 'REASSIGN_STAFF': {
      const { staffId, newRole, newCounter } = action.payload;
      const source = state.counters.find((c) => c.staffId === staffId);
      const target = state.counters.find((c) => c.id === newCounter);
      if (!source || !target) return state;

      // Update role/staff metadata and balance queue if moved to another counter
      let updated = state.counters.map((c) => {
        if (c.id === newCounter) {
          return { ...c, role: newRole, staff: source.staff, staffId: source.staffId };
        }
        return c;
      });

      if (source.id !== target.id && target.tokens.length >= 6) {
        const sortedTarget = sortTokensByPriority(target.tokens);
        const moveCount = Math.min(2, Math.floor(sortedTarget.length / 2));
        const moved = sortedTarget.slice(-moveCount);
        const movedIds = new Set(moved.map((t) => t.id));
        updated = updated.map((c) => {
          if (c.id === target.id) {
            return { ...c, tokens: c.tokens.filter((t) => !movedIds.has(t.id)) };
          }
          if (c.id === source.id) {
            return { ...c, tokens: sortTokensByPriority([...c.tokens, ...moved]) };
          }
          return c;
        });
      }

      return {
        ...state,
        counters: updated,
      };
    }

    case 'RESET_DEMO': {
      return createInitialBranchStoreState();
    }

    default:
      return state;
  }
}

const BranchStoreContext = createContext(null);

export function BranchProvider({ children }) {
  const [storeState, rawDispatch] = useReducer(branchReducer, undefined, loadInitialState);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const channelRef = React.useRef(null);
  const skipNextBroadcastRef = React.useRef(false);

  // Refresh clock every 30s for live time estimates
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // BroadcastChannel + localStorage cross-tab sync
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event) => {
        if (event?.data?.type === 'STATE_SYNC' && event.data.payload) {
          skipNextBroadcastRef.current = true;
          rawDispatch({ type: 'SYNC_EXTERNAL', payload: event.data.payload });
        }
      };
    }

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          skipNextBroadcastRef.current = true;
          rawDispatch({ type: 'SYNC_EXTERNAL', payload: parsed });
        } catch {
          // Ignore malformed storage payload
        }
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Persist to localStorage & broadcast whenever state changes locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storeState));
    } catch {
      // Ignore quota errors
    }

    if (skipNextBroadcastRef.current) {
      skipNextBroadcastRef.current = false;
      return;
    }

    if (channelRef.current) {
      try {
        channelRef.current.postMessage({ type: 'STATE_SYNC', payload: storeState });
      } catch {
        // Ignore closed channel
      }
    }
  }, [storeState]);

  const value = React.useMemo(
    () => ({
      storeState,
      dispatch: rawDispatch,
      nowMs,
      refreshClock: () => setNowMs(Date.now()),
    }),
    [storeState, nowMs]
  );

  return <BranchStoreContext.Provider value={value}>{children}</BranchStoreContext.Provider>;
}

export function useBranchStore() {
  const ctx = useContext(BranchStoreContext);
  if (!ctx) {
    throw new Error('useBranchStore must be used inside BranchProvider');
  }
  return ctx;
}
