'use client';

import React from 'react';
import { User, Battery, Radio, Activity } from 'lucide-react';

export default function MetricCards({ reading, isConnected, persona }) {
  const batteryLevel = reading?.batteryLevel ?? 100;
  const activeEvent = reading?.activeEvent || null;
  const trendText = reading?.trend ? reading.trend.replace('_', ' ') : 'Stable';
  const lastSync = reading?.timestamp
    ? new Date(reading.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    : 'Standby';

  return (
    <section
      aria-label="Secondary telemetry strip"
      data-testid="secondary-telemetry-strip"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5"
    >
      {/* 1. Patient Persona */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-2xs flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Patient Profile
          </span>
          <span className="text-xs font-bold text-slate-900 truncate block mt-0.5">
            {persona?.name || 'Active Patient'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-mono font-bold shrink-0">
          <User className="w-3 h-3" aria-hidden="true" />
          {persona?.id || 'VP-03'}
        </span>
      </div>

      {/* 2. Sensor Device & Battery Meter */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-2xs flex flex-col justify-between gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
            {reading?.deviceId || persona?.deviceId || 'CGM-SENSOR-001'}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 shrink-0">
            <Battery className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            {batteryLevel}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              batteryLevel > 25 ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, batteryLevel))}%` }}
          />
        </div>
      </div>

      {/* 3. Live Sync Time */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-2xs flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Sensor Link
          </span>
          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
              aria-hidden="true"
            />
            <span>{isConnected ? 'Transmitting' : 'Standby'}</span>
          </span>
        </div>
        <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1 shrink-0">
          <Radio className="w-3 h-3 text-slate-400" aria-hidden="true" />
          {lastSync}
        </span>
      </div>

      {/* 4. Trend Momentum & Event */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-2xs flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Trend Momentum
          </span>
          <span className="text-xs font-bold capitalize text-slate-900 truncate block mt-0.5">
            {trendText}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${
            activeEvent
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          <Activity className="w-3 h-3" aria-hidden="true" />
          <span>{activeEvent ? activeEvent.replace('_', ' ') : '70–180'}</span>
        </span>
      </div>
    </section>
  );
}
