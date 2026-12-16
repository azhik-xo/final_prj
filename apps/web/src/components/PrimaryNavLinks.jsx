'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Radio,
  Utensils,
  Dumbbell,
  Siren,
  Users,
  Stethoscope
} from 'lucide-react';

const NAV_GROUPS = [
  {
    title: 'Monitoring',
    items: [
      { href: '/', label: 'Patient Dashboard', icon: Activity },
      { href: '/simulation', label: 'Simulation Lab', icon: Radio }
    ]
  },
  {
    title: 'AI Planners',
    items: [
      { href: '/diet', label: 'Diet Planner', icon: Utensils },
      { href: '/workout', label: 'Workout Planner', icon: Dumbbell }
    ]
  },
  {
    title: 'Care & Safety',
    items: [
      { href: '/emergency', label: 'Emergency Hub', icon: Siren },
      { href: '/caregiver', label: 'Caregiver Portal', icon: Users },
      { href: '/clinical', label: 'Doctor AGP', icon: Stethoscope }
    ]
  }
];

export default function PrimaryNavLinks({ onNavigate = null }) {
  const pathname = usePathname();

  return (
    <div className="space-y-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {group.title}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      if (typeof onNavigate === 'function') {
                        onNavigate();
                      }
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-950 font-bold border-l-4 border-emerald-600 shadow-2xs'
                        : 'text-slate-600 font-medium hover:text-slate-900 hover:bg-slate-100/80 border-l-4 border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
