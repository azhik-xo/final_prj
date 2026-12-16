'use client';

import React from 'react';
import { User, Battery, Radio, Activity } from 'lucide-react';

export default function MetricCards({ reading, isConnected, persona }) {
  const batteryLevel = Math.min(100, Math.max(0, Number(reading?.batteryLevel ?? 100)));
  const litCells = Math.max(1, Math.ceil(batteryLevel / 20));
  const activeEvent = reading?.activeEvent || null;
  const trendText = reading?.trend ? reading.trend.replace('_', ' ') : 'Stable';
  const lastSync = reading?.timestamp
    ? new Date(reading.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    : 'Standby';

  const cellActiveColor =
    batteryLevel > 40
      ? 'bg-emerald-500'
      : batteryLevel > 20
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <section
      aria-label="Secondary telemetry strip"
      data-testid="secondary-telemetry-strip"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5"
    >
      {/* 1. Patient Persona */}
      <div className="bg-gradient-to-br from-white to-sky-50/40 rounded-xl border border-slate-200 border-t-2 border-t-sky-500 px-4 py-3 shadow-xs hover:shadow-md transition-all flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/80 flex items-center justify-center shrink-0">
            <User className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Patient Profile
            </span>
            <span className="text-xs font-bold text-slate-900 truncate block mt-0.5">
              {persona?.patientName || persona?.name || 'Active Patient'}
            </span>
            {persona?.patientName && persona?.condition && (
              <span className="text-[10px] font-medium text-slate-500 truncate block">
                {persona.condition}
              </span>
            )}
          </div>
        </div>
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-mono font-bold shrink-0">
          {persona?.id || 'VP-03'}
        </span>
      </div>

      {/* 2. Sensor Device & 5-Cell Segmented Battery Meter */}
      <div className="bg-gradient-to-br from-white to-emerald-50/40 rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 px-4 py-3 shadow-xs hover:shadow-md transition-all flex items-center gap-2.5">
        <div
          className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center shrink-0 ${
            batteryLevel > 25
              ? 'bg-emerald-50 text-emerald-600 ring-emerald-200/80'
              : 'bg-rose-50 text-rose-600 ring-rose-200/80'
          }`}
        >
          <Battery className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
              {reading?.deviceId || persona?.deviceId || 'CGM-SENSOR-001'}
            </span>
            <span className="text-xs font-mono font-bold text-slate-800 shrink-0">
              {batteryLevel}%
            </span>
          </div>
          <div
            data-testid="battery-cell-meter"
            role="img"
            aria-label={`Sensor battery level ${batteryLevel}%`}
            className="grid grid-cols-5 gap-1"
          >
            {[1, 2, 3, 4, 5].map((cell) => (
              <span
                key={cell}
                className={`h-2 rounded-sm transition-colors ${
                  cell <= litCells ? cellActiveColor : 'bg-slate-200/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 3. Live Sync Time & 3-Bar Signal Strength */}
      <div className="bg-gradient-to-br from-white to-cyan-50/40 rounded-xl border border-slate-200 border-t-2 border-t-cyan-500 px-4 py-3 shadow-xs hover:shadow-md transition-all flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/80 flex items-center justify-center shrink-0">
            <Radio className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Sensor Link
            </span>
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
              <span
                data-testid="signal-strength-bars"
                aria-hidden="true"
                className="inline-flex items-end gap-0.5 h-3.5"
              >
                <span
                  className={`w-1 h-1.5 rounded-xs ${
                    isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                  }`}
                />
                <span
                  className={`w-1 h-2.5 rounded-xs ${
                    isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                  }`}
                />
                <span
                  className={`w-1 h-3.5 rounded-xs ${
                    isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                  }`}
                />
              </span>
              <span className="truncate">{isConnected ? 'Transmitting' : 'Standby'}</span>
            </span>
          </div>
        </div>
        <span className="text-[11px] font-mono text-slate-500 shrink-0">
          {lastSync}
        </span>
      </div>

      {/* 4. Trend Momentum & Event */}
      <div className="bg-gradient-to-br from-white to-indigo-50/40 rounded-xl border border-slate-200 border-t-2 border-t-indigo-500 px-4 py-3 shadow-xs hover:shadow-md transition-all flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Trend Momentum
            </span>
            <span className="text-xs font-bold capitalize text-slate-900 truncate block mt-0.5">
              {trendText}
            </span>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${
            activeEvent
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          <span>{activeEvent ? activeEvent.replace('_', ' ') : '70–180'}</span>
        </span>
      </div>
    </section>
  );
}
