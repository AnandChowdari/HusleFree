import React, { useState } from 'react';

export const DEMO_ACCOUNTS = [
  {
    role: 'manager',
    name: 'Branch Manager',
    username: 'manager',
    password: 'Manager@123',
  },
  {
    role: 'employee',
    name: 'Branch Employee',
    username: 'employee',
    password: 'Employee@123',
  },
];

export default function Login({ onLogin, onBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const account = DEMO_ACCOUNTS.find(
      (candidate) =>
        candidate.username === username.trim().toLowerCase() && candidate.password === password,
    );

    if (!account) {
      setError('Incorrect username or password. Please use one of the assigned accounts below.');
      return;
    }

    setError('');
    onLogin({ role: account.role, name: account.name });
  };

  const selectAccount = (account) => {
    setUsername(account.username);
    setPassword(account.password);
    setError('');
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 sm:flex sm:items-center sm:justify-center">
      <section className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-300/40">
        <div className="border-b border-slate-200 px-7 py-7 text-center">
          <p className="text-sm font-semibold text-indigo-600">BranchPulse AI</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Staff Sign In
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Choose Manager or Employee below to sign in to your workspace.
          </p>
        </div>

        <div className="px-7 pt-6">
          <p className="text-sm font-semibold text-slate-800">1. Select your role</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                className={`rounded-xl border px-3 py-3 text-left text-sm transition ${
                  username === account.username
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800 ring-1 ring-indigo-600'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:bg-slate-50'
                }`}
                key={account.role}
                onClick={() => selectAccount(account)}
                type="button"
              >
                <span className="block font-semibold">{account.name}</span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  Opens {account.role === 'manager' ? 'Manager Cockpit' : 'Employee HUD'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <form className="space-y-5 px-7 pb-7 pt-6" onSubmit={handleSubmit}>
          <p className="text-sm font-semibold text-slate-800">2. Confirm your credentials</p>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Username</span>
            <input
              autoComplete="username"
              autoFocus
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              onChange={(event) => setUsername(event.target.value)}
              placeholder="For example: manager"
              required
              value={username}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
            <input
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              type="password"
              value={password}
            />
          </label>

          {error && (
            <p aria-live="polite" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700">
              {error}
            </p>
          )}

          <button
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
            type="submit"
          >
            Sign in
          </button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Back to User Page
            </button>
          )}
        </form>
      </section>
    </main>
  );
}
