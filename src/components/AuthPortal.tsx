import React, { useState } from 'react';
import { Lock, ShieldCheck, UserCheck, UserPlus, X } from 'lucide-react';
import { api, setMemoryToken } from '../services/api.ts';
import type { AuthStatusResponse, SafeUser, University } from '../types/platform.ts';

interface AuthPortalProps {
  open: boolean;
  onClose: () => void;
  universities: University[];
  authStatus: AuthStatusResponse;
  onAuthenticated: (user: SafeUser) => void;
  onRefreshStatus: () => void;
}

type AuthTab = 'login' | 'register' | 'admin-claim';

export const AuthPortal: React.FC<AuthPortalProps> = ({
  open,
  onClose,
  universities,
  authStatus,
  onAuthenticated,
  onRefreshStatus,
}) => {
  const [tab, setTab] = useState<AuthTab>('login');
  const [loginRoleHint, setLoginRoleHint] = useState<'student' | 'faculty' | 'admin'>('student');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerRole, setRegisterRole] = useState<'student' | 'faculty'>('student');
  const [universityId, setUniversityId] = useState(universities[2]?.id || universities[0]?.id || 'uni-01');
  const [department, setDepartment] = useState('Electrical & Computer Engineering');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({ email, password, role: loginRoleHint });
      setMemoryToken(res.token);
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.register({
        name,
        email,
        password,
        role: registerRole,
        universityId,
        department,
      });
      setMemoryToken(res.token);
      onAuthenticated(res.user);
      onRefreshStatus();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.claimAdmin({
        name: name || 'Consortium Administrator',
        email,
        password,
        universityId,
      });
      setMemoryToken(res.token);
      onAuthenticated(res.user);
      onRefreshStatus();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin setup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-portal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-800 bg-[#0B101B] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="auth-portal-title" className="font-display text-xl font-semibold text-white">
              Consortium Access Portal
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Sign in or register as Student, Faculty Mentor, or Administrator across 50 partner universities.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented Auth Mode Tabs */}
        <div className="mt-4 flex items-center gap-1 rounded-lg border border-slate-800 bg-[#070A11] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'register' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Create Account
          </button>
          {authStatus.canClaimAdmin && (
            <button
              type="button"
              onClick={() => {
                setTab('admin-claim');
                setError(null);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'admin-claim' ? 'bg-amber-600 text-white' : 'text-amber-300 hover:text-amber-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Claim Admin
            </button>
          )}
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-300">Workspace Role</span>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {(['student', 'faculty', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setLoginRoleHint(r)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-colors ${
                      loginRoleHint === r
                        ? 'border-blue-500 bg-blue-500/15 text-white'
                        : 'border-slate-800 bg-[#070A11] text-slate-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">
                {loginRoleHint === 'admin' && authStatus.adminConfigured
                  ? 'Administrator Passcode'
                  : 'Password'}
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {loginRoleHint === 'admin' && authStatus.canClaimAdmin && (
              <p className="text-xs text-amber-300">
                No administrator has been claimed yet. Switch to the &ldquo;Claim Admin&rdquo; tab above to set the initial admin password.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In to Workspace'}
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              {(['student', 'faculty'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegisterRole(r)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-colors ${
                    registerRole === r
                      ? 'border-blue-500 bg-blue-500/15 text-white'
                      : 'border-slate-800 bg-[#070A11] text-slate-400 hover:text-white'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Register as {r}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Bhagyashree Patel"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@iitb.ac.in"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-uni" className="block text-xs font-medium text-slate-300">
                Partner University (50 Institutions)
              </label>
              <select
                id="reg-uni"
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.code} — {u.name} ({u.country})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-dept" className="block text-xs font-medium text-slate-300">
                  Department
                </label>
                <input
                  id="reg-dept"
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-medium text-slate-300">
                  Password (8+ chars)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Create Account & Sign In'}
            </button>
          </form>
        )}

        {tab === 'admin-claim' && authStatus.canClaimAdmin && (
          <form onSubmit={handleClaimAdmin} className="mt-5 space-y-3.5">
            <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-200">
              First-run setup: Claim the primary Administrator account for the consortium. Once claimed, this setup route locks automatically.
            </div>

            <div>
              <label htmlFor="admin-name" className="block text-xs font-medium text-slate-300">
                Administrator Name
              </label>
              <input
                id="admin-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Consortium Director"
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-slate-300">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@consortium.edu"
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-medium text-slate-300">
                Choose Admin Password (8+ chars)
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Strong administrator password"
                className="mt-1 w-full rounded-lg border border-slate-800 bg-[#070A11] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-500 disabled:opacity-60"
            >
              {loading ? 'Securing Admin Account...' : 'Claim Administrator Access'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
