'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  {
    href: '/',
    label: 'Patient Dashboard',
    base: 'text-slate-700 hover:text-emerald-700 hover:bg-slate-100',
    active: 'text-emerald-900 bg-emerald-100 border border-emerald-300'
  },
  {
    href: '/diet',
    label: 'Diet Planner',
    base: 'text-slate-700 hover:text-emerald-700 hover:bg-slate-100',
    active: 'text-emerald-900 bg-emerald-100 border border-emerald-300'
  },
  {
    href: '/workout',
    label: 'Workout Planner',
    base: 'text-slate-700 hover:text-emerald-700 hover:bg-slate-100',
    active: 'text-emerald-900 bg-emerald-100 border border-emerald-300'
  },
  {
    href: '/caregiver',
    label: 'Caregiver Portal',
    base: 'text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100',
    active: 'text-sky-950 bg-sky-200 border border-sky-400'
  },
  {
    href: '/clinical',
    label: 'Doctor AGP',
    base: 'text-indigo-800 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100',
    active: 'text-indigo-950 bg-indigo-200 border border-indigo-400'
  },
  {
    href: '/emergency',
    label: 'Emergency Hub',
    dot: 'bg-rose-600 animate-pulse',
    base: 'text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100',
    active: 'text-rose-950 bg-rose-200 border border-rose-400'
  },
  {
    href: '/simulation',
    label: 'Simulation Lab',
    dot: 'bg-emerald-500 animate-ping',
    base: 'text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100',
    active: 'text-emerald-950 bg-emerald-200 border border-emerald-400'
  }
];

export default function PrimaryNavLinks() {
  const pathname = usePathname();

  return (
    <div className="hidden md:flex items-center gap-2">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
              isActive ? item.active : item.base
            }`}
          >
            {item.dot && <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} aria-hidden="true" />}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
