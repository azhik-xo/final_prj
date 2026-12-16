'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldAlert, LogIn, ArrowLeft, UserCheck, Stethoscope, Users } from 'lucide-react';
import {
  AUTH_CHANGE_EVENT,
  formatRoleLabel,
  getAuthUser,
  performDemoLogin
} from '../lib/auth';

const ROLE_ICONS = {
  caregiver: Users,
  doctor: Stethoscope
};

export default function RoleGuard({
  allowedRoles = [],
  portalTitle = 'Protected Clinical Portal',
  children
}) {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(null);

  useEffect(() => {
    const syncAuth = () => {
      setUser(getAuthUser());
      setChecked(true);
    };
    syncAuth();
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleQuickDemoSwitch = async (role) => {
    setSwitchingRole(role);
    await performDemoLogin(role);
    setUser(getAuthUser());
    setSwitchingRole(null);
  };

  if (!checked) {
    return (
      <div className="flex-1 bg-slate-50 py-12 px-4 text-center">
        <div className="max-w-md mx-auto p-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Verifying clinical role authorization...
          </p>
        </div>
      </div>
    );
  }

  const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());
  const isAuthorized = Boolean(
    user && normalizedAllowed.includes(String(user.role || '').toLowerCase())
  );

  if (isAuthorized) {
    return <>{children}</>;
  }

  return (
    <section
      aria-labelledby="rbac-restricted-heading"
      className="flex-1 bg-slate-50 py-12 px-4 sm:px-6"
    >
      <div className="max-w-xl mx-auto rounded-2xl border border-rose-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-rose-100 text-rose-700 shrink-0">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-50 text-rose-800 border border-rose-200">
              Role-Based Access Control
            </span>
            <h1 id="rbac-restricted-heading" className="text-xl font-bold text-slate-900">
              Access Restricted (RBAC)
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {portalTitle} requires an authorized{' '}
              <span className="font-semibold text-slate-900">
                {allowedRoles.map(formatRoleLabel).join(' or ')}
              </span>{' '}
              session.{' '}
              {user ? (
                <>
                  You are currently signed in as{' '}
                  <span className="font-semibold text-slate-900">
                    {user.name} ({formatRoleLabel(user.role)})
                  </span>
                  .
                </>
              ) : (
                'No active simulation session was detected.'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            1-Click Simulation Role Switch
          </p>
          <div className="flex flex-wrap gap-2.5">
            {allowedRoles.map((role) => {
              const Icon = ROLE_ICONS[role] || UserCheck;
              const isBusy = switchingRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  disabled={Boolean(switchingRole)}
                  onClick={() => handleQuickDemoSwitch(role)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isBusy
                      ? `Signing in as ${formatRoleLabel(role)}...`
                      : `Sign In as ${formatRoleLabel(role)}`}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500">
            Simulation accounts use temporary HS256 JWT tokens for educational evaluation only.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Sign In / Switch Account</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to Patient Dashboard</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
