'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import {
  AUTH_CHANGE_EVENT,
  clearAuthSession,
  formatRoleLabel,
  getAuthUser
} from '../lib/auth';

const ROLE_BADGE_STYLES = {
  doctor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  caregiver: 'bg-sky-100 text-sky-800 border-sky-200',
  patient: 'bg-emerald-100 text-emerald-800 border-emerald-200'
};

export default function NavbarAuthStatus() {
  const [user, setUser] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      setUser(getAuthUser());
      setHydrated(true);
    };

    syncAuth();
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  if (!hydrated) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Sign In</span>
      </Link>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Sign In</span>
      </Link>
    );
  }

  const badgeClass =
    ROLE_BADGE_STYLES[user.role] || 'bg-slate-100 text-slate-800 border-slate-200';

  return (
    <div className="flex items-center gap-2" data-testid="navbar-auth-status">
      <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span className="text-xs font-semibold text-slate-800 max-w-[140px] truncate">
          {user.name}
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${badgeClass}`}
        >
          {formatRoleLabel(user.role)}
        </span>
      </div>

      <button
        type="button"
        onClick={clearAuthSession}
        aria-label={`Sign out ${user.name}`}
        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-700 font-semibold text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
      >
        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Sign Out</span>
      </button>
    </div>
  );
}
