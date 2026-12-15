import React, { useCallback, useEffect, useState } from 'react';
import { Building2, LogOut, RefreshCw, ShieldCheck, Users, Wifi, WifiOff } from 'lucide-react';
import { getConnectionMode, getState } from './api/client';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import EmployeeHUD from './pages/kiosk_staff/EmployeeHUD';
import Login from './components/Login';

const SESSION_KEY = 'branchpulse-auth-session';

function normalizeRoute(pathname) {
  if (pathname.startsWith('/staff')) return '/staff';
  if (pathname.startsWith('/manager')) return '/manager';
  return '/login';
}

function getStoredSession() {
  try {
    const session = JSON.parse(window.localStorage.getItem(SESSION_KEY));
    return session?.role === 'manager' || session?.role === 'employee' ? session : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(getStoredSession);
  const [route, setRoute] = useState(() => normalizeRoute(window.location.pathname));
  const [branchState, setBranchState] = useState(null);
  const [connectionMode, setConnectionMode] = useState('live-backend');
  const [loading, setLoading] = useState(true);

  const refreshState = useCallback(async () => {
    const data = await getState();
    setBranchState(data);
    setConnectionMode(getConnectionMode());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return undefined;
    }

    refreshState();
    const interval = setInterval(refreshState, 4000);
    const handlePop = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener('popstate', handlePop);
    return () => {
      clearInterval(interval);
      window.removeEventListener('popstate', handlePop);
    };
  }, [refreshState, session]);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setRoute(path);
  };

  const handleLogin = (nextSession) => {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    navigate(nextSession.role === 'manager' ? '/manager' : '/staff');
  };

  const handleLogout = () => {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setBranchState(null);
    setLoading(false);
    navigate('/login');
  };

  if (!session) {
    return <Login onLogin={handleLogin} />;
  }

  const allowedRoute = session.role === 'manager' ? '/manager' : '/staff';
  const isAuthorizedRoute = route === allowedRoute;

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

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/15 text-indigo-200 border border-indigo-500/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              {session.role === 'manager' ? 'Manager' : 'Employee'}
            </span>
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
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {!isAuthorizedRoute ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-indigo-600" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">This page is restricted</h2>
            <p className="mt-1 text-sm text-slate-500">Your account can access the {session.role === 'manager' ? 'Manager Cockpit' : 'Employee HUD'} only.</p>
            <button
              className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              onClick={() => navigate(allowedRoute)}
            >
              Open my workspace
            </button>
          </div>
        ) : loading || !branchState ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
            Loading synchronized branch state...
          </div>
        ) : session.role === 'manager' ? (
          <ManagerDashboard state={branchState} onStateUpdate={setBranchState} />
        ) : (
          <EmployeeHUD state={branchState} onStateUpdate={setBranchState} />
        )}
      </main>
    </div>
  );
}
