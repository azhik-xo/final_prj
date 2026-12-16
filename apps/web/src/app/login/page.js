'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  Users,
  Stethoscope,
  ArrowRight,
  Info
} from 'lucide-react';
import {
  DEMO_ACCOUNTS,
  getAuthUser,
  performDemoLogin,
  setAuthSession
} from '../../lib/auth';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_META = {
  patient: {
    icon: HeartPulse,
    accent: 'border-emerald-200 bg-emerald-50/70 hover:border-emerald-400',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    button: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    targetRoute: '/'
  },
  caregiver: {
    icon: Users,
    accent: 'border-sky-200 bg-sky-50/70 hover:border-sky-400',
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    button: 'bg-sky-700 hover:bg-sky-800 text-white',
    targetRoute: '/caregiver'
  },
  doctor: {
    icon: Stethoscope,
    accent: 'border-indigo-200 bg-indigo-50/70 hover:border-indigo-400',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    button: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    targetRoute: '/clinical'
  }
};

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('signin');
  const [currentUser, setCurrentUser] = useState(null);

  // Sign In form state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [signInErrors, setSignInErrors] = useState({});

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState('patient');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regErrors, setRegErrors] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyDemoRole, setBusyDemoRole] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    setCurrentUser(getAuthUser());
  }, []);

  const routeForRole = (role) => ROLE_META[role]?.targetRoute || '/';

  const validateSignInField = (field, value) => {
    if (field === 'email') {
      if (!value.trim()) return 'Email address is required.';
      if (!EMAIL_REGEX.test(value.trim())) return 'Enter a valid email address.';
    }
    if (field === 'password') {
      if (!value) return 'Password is required.';
    }
    return null;
  };

  const validateRegField = (field, value) => {
    if (field === 'name') {
      if (!value.trim() || value.trim().length < 2) {
        return 'Full name must be at least 2 characters.';
      }
    }
    if (field === 'email') {
      if (!value.trim()) return 'Email address is required.';
      if (!EMAIL_REGEX.test(value.trim())) return 'Enter a valid email address.';
    }
    if (field === 'password') {
      if (!value || value.length < 6) {
        return 'Password must be at least 6 characters.';
      }
    }
    return null;
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    const emailErr = validateSignInField('email', signInEmail);
    const passwordErr = validateSignInField('password', signInPassword);
    if (emailErr || passwordErr) {
      setSignInErrors({
        ...(emailErr ? { email: emailErr } : {}),
        ...(passwordErr ? { password: passwordErr } : {})
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: signInEmail.trim(),
          password: signInPassword
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setStatusMessage({
          type: 'error',
          text: json.message || 'Invalid simulation email or password.'
        });
        return;
      }

      setAuthSession(json.data.token, json.data.user);
      setCurrentUser(json.data.user);
      setStatusMessage({
        type: 'success',
        text: `Signed in as ${json.data.user.name}. Redirecting...`
      });
      router.push(routeForRole(json.data.user.role));
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Unable to reach authentication service. Try a 1-click simulation role below.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    const nameErr = validateRegField('name', regName);
    const emailErr = validateRegField('email', regEmail);
    const passwordErr = validateRegField('password', regPassword);

    if (nameErr || emailErr || passwordErr) {
      setRegErrors({
        ...(nameErr ? { name: nameErr } : {}),
        ...(emailErr ? { email: emailErr } : {}),
        ...(passwordErr ? { password: passwordErr } : {})
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          role: regRole
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setStatusMessage({
          type: 'error',
          text: json.message || 'Unable to register simulation account.'
        });
        return;
      }

      setAuthSession(json.data.token, json.data.user);
      setCurrentUser(json.data.user);
      setStatusMessage({
        type: 'success',
        text: `Account created for ${json.data.user.name}. Redirecting...`
      });
      router.push(routeForRole(json.data.user.role));
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Unable to reach authentication service for registration.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoRoleClick = async (role) => {
    setStatusMessage(null);
    setBusyDemoRole(role);
    const result = await performDemoLogin(role, API_BASE);
    setBusyDemoRole(null);

    if (result.success) {
      setCurrentUser(result.user);
      setStatusMessage({
        type: 'success',
        text: `Signed in as ${result.user.name}. Redirecting...`
      });
      router.push(routeForRole(result.user.role));
    }
  };

  return (
    <div className="flex-1 bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Clinical Portal Sign In &amp; Role Access
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                GlucoGuard Role-Based Access Control (Patient, Caregiver, Physician) • Simulation Auth
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm transition-colors"
          >
            <span>Open Patient Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Active Session Notice */}
        {currentUser && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>
                Active simulation session: <strong>{currentUser.name}</strong> ({currentUser.role})
              </span>
            </div>
            <Link
              href={routeForRole(currentUser.role)}
              className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline"
            >
              Go to {currentUser.role} portal
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Credential Forms */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            {/* Accessible Tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200"
            >
              <button
                type="button"
                role="tab"
                id="tab-signin"
                aria-selected={activeTab === 'signin'}
                aria-controls="panel-signin"
                onClick={() => {
                  setActiveTab('signin');
                  setStatusMessage(null);
                }}
                className={`min-h-[44px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  activeTab === 'signin'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                role="tab"
                id="tab-signup"
                aria-selected={activeTab === 'signup'}
                aria-controls="panel-signup"
                onClick={() => {
                  setActiveTab('signup');
                  setStatusMessage(null);
                }}
                className={`min-h-[44px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  activeTab === 'signup'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Create Account</span>
              </button>
            </div>

            {statusMessage && (
              <div
                role={statusMessage.type === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className={`p-3.5 rounded-xl border text-xs font-medium flex items-start gap-2 ${
                  statusMessage.type === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                {statusMessage.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            {activeTab === 'signin' ? (
              <form
                id="panel-signin"
                role="tabpanel"
                aria-labelledby="tab-signin"
                noValidate
                onSubmit={handleSignInSubmit}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label htmlFor="signin-email" className="block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="signin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    required
                    value={signInEmail}
                    onChange={(e) => {
                      setSignInEmail(e.target.value);
                      if (signInErrors.email) {
                        setSignInErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    onBlur={() => {
                      if (signInEmail) {
                        const err = validateSignInField('email', signInEmail);
                        setSignInErrors((prev) => ({ ...prev, email: err || undefined }));
                      }
                    }}
                    aria-invalid={Boolean(signInErrors.email)}
                    aria-describedby={signInErrors.email ? 'signin-email-error' : undefined}
                    placeholder="doctor@glucoguard.sim"
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  {signInErrors.email && (
                    <p id="signin-email-error" className="text-xs font-medium text-rose-600">
                      {signInErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="signin-password" className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="signin-password"
                      name="password"
                      type={showSignInPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={signInPassword}
                      onChange={(e) => {
                        setSignInPassword(e.target.value);
                        if (signInErrors.password) {
                          setSignInErrors((prev) => ({ ...prev, password: undefined }));
                        }
                      }}
                      onBlur={() => {
                        if (signInPassword) {
                          const err = validateSignInField('password', signInPassword);
                          setSignInErrors((prev) => ({ ...prev, password: err || undefined }));
                        }
                      }}
                      aria-invalid={Boolean(signInErrors.password)}
                      aria-describedby={signInErrors.password ? 'signin-password-error' : undefined}
                      placeholder="Enter simulation password"
                      className="w-full min-h-[48px] pl-3.5 pr-14 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      aria-pressed={showSignInPassword}
                      aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowSignInPassword((v) => !v)}
                      className="absolute right-1.5 min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                    >
                      {showSignInPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {signInErrors.password && (
                    <p id="signin-password-error" className="text-xs font-medium text-rose-600">
                      {signInErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{isSubmitting ? 'Signing In...' : 'Sign In with Credentials'}</span>
                </button>
              </form>
            ) : (
              <form
                id="panel-signup"
                role="tabpanel"
                aria-labelledby="tab-signup"
                noValidate
                onSubmit={handleRegisterSubmit}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label htmlFor="signup-name" className="block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    pattern="[\p{L}\.\- ]+"
                    required
                    value={regName}
                    onChange={(e) => {
                      setRegName(e.target.value);
                      if (regErrors.name) {
                        setRegErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    onBlur={() => {
                      if (regName) {
                        const err = validateRegField('name', regName);
                        setRegErrors((prev) => ({ ...prev, name: err || undefined }));
                      }
                    }}
                    aria-invalid={Boolean(regErrors.name)}
                    aria-describedby={regErrors.name ? 'signup-name-error' : undefined}
                    placeholder="Dr. Evelyn Reed"
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  {regErrors.name && (
                    <p id="signup-name-error" className="text-xs font-medium text-rose-600">
                      {regErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    required
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      if (regErrors.email) {
                        setRegErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    onBlur={() => {
                      if (regEmail) {
                        const err = validateRegField('email', regEmail);
                        setRegErrors((prev) => ({ ...prev, email: err || undefined }));
                      }
                    }}
                    aria-invalid={Boolean(regErrors.email)}
                    aria-describedby={regErrors.email ? 'signup-email-error' : undefined}
                    placeholder="clinician@glucoguard.sim"
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  {regErrors.email && (
                    <p id="signup-email-error" className="text-xs font-medium text-rose-600">
                      {regErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="signup-role" className="block text-xs font-semibold text-slate-700">
                    Simulation Role
                  </label>
                  <select
                    id="signup-role"
                    name="role"
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="patient">Patient (Self-Monitoring &amp; Planners)</option>
                    <option value="caregiver">Caregiver (Multi-Patient Oversight)</option>
                    <option value="doctor">Doctor (AGP Analytics &amp; Consult Notes)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-700">
                    Create Password (min 6 characters)
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="signup-password"
                      name="password"
                      type={showRegPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={6}
                      required
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        if (regErrors.password) {
                          setRegErrors((prev) => ({ ...prev, password: undefined }));
                        }
                      }}
                      onBlur={() => {
                        if (regPassword) {
                          const err = validateRegField('password', regPassword);
                          setRegErrors((prev) => ({ ...prev, password: err || undefined }));
                        }
                      }}
                      aria-invalid={Boolean(regErrors.password)}
                      aria-describedby={regErrors.password ? 'signup-password-error' : undefined}
                      placeholder="Minimum 6 characters"
                      className="w-full min-h-[48px] pl-3.5 pr-14 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      aria-pressed={showRegPassword}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowRegPassword((v) => !v)}
                      className="absolute right-1.5 min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                    >
                      {showRegPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {regErrors.password && (
                    <p id="signup-password-error" className="text-xs font-medium text-rose-600">
                      {regErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{isSubmitting ? 'Creating Account...' : 'Create Simulation Account'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: 1-Click Simulation Role Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  1-Click Simulation Role Access
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                  Simulation Only
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                For academic evaluation and demo walkthroughs, sign in instantly using one of the three seeded clinical simulation personas below.
              </p>

              <div className="space-y-3">
                {DEMO_ACCOUNTS.map((account) => {
                  const meta = ROLE_META[account.role];
                  const Icon = meta.icon;
                  const isBusy = busyDemoRole === account.role;
                  return (
                    <div
                      key={account.role}
                      className={`rounded-xl border p-4 transition-colors space-y-3 ${meta.accent}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-800 shrink-0">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-slate-900">
                                {account.title}
                              </h3>
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${meta.badge}`}
                              >
                                {account.role}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">{account.permissions}</p>
                            <p className="text-[11px] font-mono text-slate-500 mt-1">
                              {account.email} / {account.passwordHint}
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={Boolean(busyDemoRole)}
                        onClick={() => handleDemoRoleClick(account.role)}
                        className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${meta.button}`}
                      >
                        <LogIn className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {isBusy
                            ? `Signing in as ${account.role}...`
                            : `Sign In as ${account.role.charAt(0).toUpperCase() + account.role.slice(1)}`}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3 text-xs text-slate-500">
              <Info className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>Non-Medical Prototype Notice:</strong> Authentication issues temporary simulation HS256 JWT credentials for RBAC demonstration. The Patient Dashboard remains accessible without mandatory sign-in.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
