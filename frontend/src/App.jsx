import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, LayoutDashboard, MonitorSmartphone, RefreshCw, Users, Wifi, WifiOff } from 'lucide-react';
import { getConnectionMode, getState } from './api/client';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import EmployeeHUD from './pages/kiosk_staff/EmployeeHUD';
import GuestKiosk from './pages/kiosk_staff/GuestKiosk';
import {
  BranchProvider,
  deriveLoadStatus,
  getNowServingRemainingMins,
  queueClearTime,
  useBranchStore,
} from './pages/kiosk_staff/branchStore';

const ROUTES = [
  { path: '/manager', label: 'Manager Cockpit', icon: LayoutDashboard },
  { path: '/staff', label: 'Employee HUD', icon: Users },
  { path: '/kiosk', label: 'Guest Kiosk', icon: MonitorSmartphone },
];

function normalizeRoute(pathname) {
  if (pathname.startsWith('/staff')) return '/staff';
  if (pathname.startsWith('/kiosk')) return '/kiosk';
  return '/manager';
}

function AppShell() {
  const { storeState, nowMs } = useBranchStore();
  const [route, setRoute] = useState(() => normalizeRoute(window.location.pathname));
  const [branchState, setBranchState] = useState(null);
  const [connectionMode, setConnectionMode] = useState('live-backend');
  const [loading, setLoading] = useState(true);

  const syncedBranchState = useMemo(() => {
    if (!branchState) return null;
    const counters = (storeState.counters || []).map((c) => {
      const queueCount = c.tokens.length;
      const avgWait = Math.round(
        queueClearTime(c) + getNowServingRemainingMins(storeState.nowServing?.[c.id], nowMs)
      );
      return {
        id: c.id,
        name: c.name,
        role: c.role,
        staff_name: c.staff,
        staff_id: c.staffId,
        queue_count: queueCount,
        avg_wait_mins: avgWait,
        status: deriveLoadStatus(queueCount),
      };
    });

    const totalInQueue = counters.reduce((s, c) => s + c.queue_count, 0);
    const avgWaitMins =
      counters.length > 0
        ? Math.round(counters.reduce((s, c) => s + c.avg_wait_mins, 0) / counters.length)
        : 0;
    const slaBreachCount = counters.filter((c) => c.avg_wait_mins >= 15).length;

    const syncedRoster = (branchState.staff_roster || []).map((r) => {
      const counterMatch = (storeState.counters || []).find((c) => c.staffId === r.staff_id);
      return counterMatch
        ? { ...r, current_role: counterMatch.role, assigned_counter: counterMatch.id }
        : r;
    });

    const syncedTokens = (storeState.counters || []).flatMap((c) =>
      (c.tokens || []).map((t) => ({
        token_id: t.id,
        guest_name: t.name,
        segment: t.segment,
        intent: t.service,
        is_digital_eligible: false,
        assigned_counter: c.id,
        wait_mins: Math.round(queueClearTime(c)),
        status: 'Waiting',
        rag_staff_brief: t.ragStaffBrief,
      }))
    );

    return {
      ...branchState,
      counters,
      staff_roster: syncedRoster,
      tokens: syncedTokens,
      kpis: {
        ...(branchState.kpis || {}),
        avg_wait_mins: avgWaitMins,
        total_in_queue: totalInQueue,
        digital_deflected_count: storeState.deflectedToday,
        active_staff_count: counters.filter((c, i) => storeState.counters[i]?.status === 'available').length,
        sla_breach_count: slaBreachCount,
      },
    };
  }, [branchState, storeState, nowMs]);

  const refreshState = useCallback(async () => {
    const data = await getState();
    setBranchState(data);
    setConnectionMode(getConnectionMode());
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshState();
    const interval = setInterval(refreshState, 4000);
    const handlePop = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener('popstate', handlePop);
    return () => {
      clearInterval(interval);
      window.removeEventListener('popstate', handlePop);
    };
  }, [refreshState]);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setRoute(path);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center shadow">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-semibold tracking-tight leading-tight">
                BranchPulse AI
              </h1>
              <p className="text-xs text-slate-400">
                {branchState?.branch_info?.branch_name || 'Main Urban Branch'} · {branchState?.branch_info?.branch_id || 'BR-04'}
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl">
            {ROUTES.map(({ path, label, icon: Icon }) => {
              const active = route === path;
              return (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                connectionMode === 'live-backend'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}
            >
              {connectionMode === 'live-backend' ? (
                <>
                  <Wifi className="h-3.5 w-3.5" /> Live API
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" /> Mock Fallback
                </>
              )}
            </span>
            <button
              onClick={refreshState}
              title="Refresh live state"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {loading || !syncedBranchState ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
            Loading synchronized branch state...
          </div>
        ) : route === '/manager' ? (
          <ManagerDashboard state={syncedBranchState} onStateUpdate={setBranchState} />
        ) : route === '/staff' ? (
          <EmployeeHUD state={syncedBranchState} onStateUpdate={setBranchState} />
        ) : (
          <GuestKiosk state={syncedBranchState} onStateUpdate={refreshState} />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BranchProvider>
      <AppShell />
    </BranchProvider>
  );
}
