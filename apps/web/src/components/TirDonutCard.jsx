'use client';

import React from 'react';
import { Zap, PieChart } from 'lucide-react';

function buildSparklineGeometry(readings, width = 120, height = 28) {
  const recent = readings.slice(-12).filter((r) => typeof r?.glucose === 'number');
  if (recent.length < 2) return null;

  const vals = recent.map((r) => r.glucose);
  const minVal = Math.min(...vals, 65);
  const maxVal = Math.max(...vals, 185);
  const span = Math.max(20, maxVal - minVal);

  const coords = recent.map((r, idx) => {
    const x = (idx / (recent.length - 1)) * width;
    const y = height - ((r.glucose - minVal) / span) * (height - 4) - 2;
    return { x, y };
  });

  const linePoints = coords.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const areaPoints = `0,${height} ${linePoints} ${width},${height}`;
  const last = coords[coords.length - 1];

  return { linePoints, areaPoints, last };
}

export default function TirDonutCard({ readings = [], reading = null }) {
  const valid = Array.isArray(readings)
    ? readings.filter((r) => typeof r?.glucose === 'number')
    : [];
  const total = valid.length;

  const inTargetCount = valid.filter((r) => r.glucose >= 70 && r.glucose <= 180).length;
  const lowCount = valid.filter((r) => r.glucose < 70).length;
  const highCount = valid.filter((r) => r.glucose > 180).length;

  const targetPct = total > 0 ? Math.round((inTargetCount / total) * 100) : 0;
  const lowPct = total > 0 ? Math.round((lowCount / total) * 100) : 0;
  const highPct = total > 0 ? Math.max(0, 100 - targetPct - lowPct) : 0;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const targetLen = (targetPct / 100) * circumference;
  const lowLen = (lowPct / 100) * circumference;
  const highLen = (highPct / 100) * circumference;

  const activeEvent = reading?.activeEvent || null;
  const spark = buildSparklineGeometry(valid);

  return (
    <section
      data-testid="tir-donut-card"
      className="bg-gradient-to-b from-white to-slate-50/50 rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <span className="w-6 h-6 rounded-lg bg-sky-50 border border-sky-200/80 flex items-center justify-center text-sky-600">
            <PieChart className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span>Time-in-Range Mix</span>
        </span>
        <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
          {total > 0 ? `${total} pts` : 'Standby'}
        </span>
      </div>

      {/* Donut Ring + 3-Row Legend */}
      <div className="flex items-center gap-4">
        <div className="relative w-24 h-24 shrink-0">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full -rotate-90 drop-shadow-xs"
            role="img"
            aria-label={`Time in range donut chart: ${targetPct}% in target, ${lowPct}% below 70, ${highPct}% above 180`}
          >
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#f1f5f9"
              strokeWidth="11"
            />
            {total > 0 && (
              <>
                {targetLen > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="11"
                    strokeDasharray={`${targetLen} ${circumference}`}
                    strokeDashoffset={0}
                  />
                )}
                {lowLen > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="11"
                    strokeDasharray={`${lowLen} ${circumference}`}
                    strokeDashoffset={-targetLen}
                  />
                )}
                {highLen > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="11"
                    strokeDasharray={`${highLen} ${circumference}`}
                    strokeDashoffset={-(targetLen + lowLen)}
                  />
                )}
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-lg font-black font-mono text-slate-900 leading-none">
              {targetPct}%
            </span>
            <span className="text-[9px] font-semibold text-slate-500 mt-0.5">
              In Target
            </span>
          </div>
        </div>

        {/* 3-Row Legend with Tonal % Pills */}
        <div className="flex-1 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
              In Target (70–180)
            </span>
            <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70">
              {targetPct}%
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" aria-hidden="true" />
              Below 70
            </span>
            <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200/70">
              {lowPct}%
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" aria-hidden="true" />
              Above 180
            </span>
            <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/70">
              {highPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Metabolic Status + Shaded Sparkline */}
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Metabolic Status
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 mt-0.5">
            <Zap
              className={`w-3.5 h-3.5 shrink-0 ${
                activeEvent ? 'text-amber-500' : 'text-emerald-600'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">
              {activeEvent ? activeEvent.replace('_', ' ').toUpperCase() : 'Stable Baseline'}
            </span>
          </span>
        </div>

        {spark && (
          <svg
            viewBox="0 0 120 28"
            className="w-24 h-7 shrink-0 overflow-visible"
            role="img"
            aria-label="Recent 12-point glucose trend sparkline"
          >
            <defs>
              <linearGradient id="tirSparkFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <polygon fill="url(#tirSparkFill)" points={spark.areaPoints} />
            <polyline
              fill="none"
              stroke="#0284c7"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={spark.linePoints}
            />
            <circle cx={spark.last.x} cy={spark.last.y} r="2.5" fill="#0284c7" />
          </svg>
        )}
      </div>
    </section>
  );
}
