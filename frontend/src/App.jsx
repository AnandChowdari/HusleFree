import React, { useCallback, useEffect, useState } from 'react';
import { Building2, LogOut, RefreshCw, ShieldCheck, Users, Wifi, WifiOff } from 'lucide-react';
import { getConnectionMode, getState } from './api/client';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import EmployeeHUD from './pages/kiosk_staff/EmployeeHUD';
import GuestKiosk from './pages/kiosk_staff/GuestKiosk';
import Login from './components/Login';

const SESSION_KEY = 'branchpulse-auth-session';

const ROLE_CONFIG = {
  manager: { route: '/manager', badge: 'Manager', workspaceName: 'Manager Cockpit' },
  employee: { route: '/staff', badge: 'Employee', workspaceName: 'Employee HUD' },
};

function normalizeRoute(pathname) {
  if (pathname.startsWith('/staff')) return '/staff';
  if (pathname.startsWith('/manager')) return '/manager';
  if (pathname.startsWith('/login')) return '/login';
  return '/';
}

function getStoredSession() {
  try {
    const session = JSON.parse(window.localStorage.getItem(SESSION_KEY));
    return ROLE_CONFIG[session?.role] ? session : null;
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
    const handlePop = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener('popstate', handlePop);

    if (route === '/login') {
      setLoading(false);
      return () => window.removeEventListener('popstate', handlePop);
    }

    refreshState();
    const interval = setInterval(refreshState, 4000);
    return () => {
      clearInterval(interval);
      window.removeEventListener('popstate', handlePop);
    };
  }, [refreshState, route]);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setRoute(path);
  };

  const handleLogin = (nextSession) => {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    navigate(ROLE_CONFIG[nextSession.role]?.route || '/');
  };

  const handleLogout = () => {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
    navigate('/');
  };

  if (route === '/login') {
    return <Login onLogin={handleLogin} onBack={() => navigate('/')} />;
  }

  // Public User Page at http://localhost:5173/ (No logout, light blue header, no header icons, Login button for staff)
  if (route === '/') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="sticky top-0 z-30 bg-sky-100 text-slate-900 border-b border-sky-200 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-base font-bold tracking-tight leading-tight text-slate-900">
                BranchPulse AI
              </h1>
              <p className="text-xs text-slate-600">
                {branchState?.branch_info?.branch_name || 'Main Urban Branch'} · {branchState?.branch_info?.branch_id || 'BR-04'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="rounded-lg bg-sky-600 hover:bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition"
            >
              Login
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
          {loading || !branchState ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
              Loading branch service kiosk...
            </div>
          ) : (
            <GuestKiosk state={branchState} onStateUpdate={refreshState} />
          )}
        </main>
      </div>
    );
  }

  // Protected Manager / Employee Routes
  if (!session) {
    return <Login onLogin={handleLogin} onBack={() => navigate('/')} />;
  }

  const roleMeta = ROLE_CONFIG[session.role];
  const allowedRoute = roleMeta.route;
  const isAuthorizedRoute = route === allowedRoute;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-sky-100 text-slate-900 border-b border-sky-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-sky-600 flex items-center justify-center shadow-xs">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-semibold tracking-tight leading-tight text-slate-900">
                BranchPulse AI
              </h1>
              <p className="text-xs text-slate-600">
                {branchState?.branch_info?.branch_name || 'Main Urban Branch'} · {branchState?.branch_info?.branch_id || 'BR-04'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-200/80 text-sky-900 border border-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {roleMeta.badge}
            </span>
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                connectionMode === 'live-backend'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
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
              className="p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-sky-200/70 transition"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-sky-200/70 transition"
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
            <p className="mt-1 text-sm text-slate-500">Your account can access the {roleMeta.workspaceName} only.</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                onClick={() => navigate(allowedRoute)}
              >
                Open my workspace
              </button>
              <button
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => navigate('/')}
              >
                Go to User Page
              </button>
            </div>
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
