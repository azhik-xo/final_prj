'use client';

import React from 'react';
import { Activity } from 'lucide-react';

const MIN_GLUCOSE = 40;
const MAX_GLUCOSE = 400;

function valueToAngle(value) {
  const clamped = Math.min(MAX_GLUCOSE, Math.max(MIN_GLUCOSE, value));
  const ratio = (clamped - MIN_GLUCOSE) / (MAX_GLUCOSE - MIN_GLUCOSE);
  return 180 - ratio * 180;
}

function polarToCartesian(cx, cy, radius, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy - radius * Math.sin(rad)
  };
}

function describeArc(cx, cy, radius, startValue, endValue) {
  const startAngle = valueToAngle(startValue);
  const endAngle = valueToAngle(endValue);
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArcFlag = Math.abs(startAngle - endAngle) > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function getZoneMeta(glucose) {
  if (glucose === null || glucose === undefined) {
    return {
      label: 'Standby',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
      textClass: 'text-slate-700',
      accentHex: '#64748b'
    };
  }
  if (glucose < 54) {
    return {
      label: 'Severe Low (<54)',
      badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
      textClass: 'text-rose-700',
      accentHex: '#e11d48'
    };
  }
  if (glucose < 70) {
    return {
      label: 'Low (<70)',
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
      textClass: 'text-rose-600',
      accentHex: '#f43f5e'
    };
  }
  if (glucose <= 180) {
    return {
      label: 'In Target (70–180)',
      badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
      textClass: 'text-emerald-700',
      accentHex: '#10b981'
    };
  }
  if (glucose <= 250) {
    return {
      label: 'Elevated (181–250)',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
      textClass: 'text-amber-700',
      accentHex: '#f59e0b'
    };
  }
  return {
    label: 'Critical High (>250)',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    textClass: 'text-rose-700',
    accentHex: '#be123c'
  };
}

export default function GlucoseArcGauge({ reading }) {
  const hasReading = reading && typeof reading.glucose === 'number';
  const glucose = hasReading ? reading.glucose : null;
  const roundedGlucose = hasReading ? Math.round(glucose) : null;
  const rateOfChange = reading ? Number(reading.rateOfChange || 0) : 0;
  const trendArrow = reading?.trendArrow || '→';
  const zone = getZoneMeta(glucose);

  const cx = 130;
  const cy = 122;
  const radius = 92;

  const indicatorAngle = valueToAngle(hasReading ? glucose : 110);
  const indicatorDot = polarToCartesian(cx, cy, radius, indicatorAngle);
  const needleTip = polarToCartesian(cx, cy, radius - 14, indicatorAngle);
  const needleBase = polarToCartesian(cx, cy, 42, indicatorAngle);

  const segments = [
    { from: 40, to: 70, color: '#f43f5e' },
    { from: 70, to: 180, color: '#10b981' },
    { from: 180, to: 250, color: '#f59e0b' },
    { from: 250, to: 400, color: '#e11d48' }
  ];

  return (
    <section
      data-testid="glucose-arc-gauge"
      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
          <span>Interstitial Glucose</span>
        </span>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${zone.badgeClass}`}>
          {zone.label}
        </span>
      </div>

      {/* Semi-Circular SVG Gauge */}
      <div className="relative mt-2 flex flex-col items-center">
        <svg
          viewBox="0 0 260 144"
          className="w-full max-w-[260px] overflow-visible"
          role="img"
          aria-label={
            hasReading
              ? `Interstitial glucose radial gauge showing ${roundedGlucose} mg/dL, ${zone.label}`
              : 'Interstitial glucose radial gauge on standby'
          }
        >
          {/* Background Track */}
          <path
            d={describeArc(cx, cy, radius, 40, 400)}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Clinical Zone Segments */}
          {segments.map((seg) => (
            <path
              key={`${seg.from}-${seg.to}`}
              d={describeArc(cx, cy, radius, seg.from, seg.to)}
              fill="none"
              stroke={seg.color}
              strokeWidth="12"
              strokeLinecap="butt"
              opacity={hasReading ? 0.9 : 0.4}
            />
          ))}

          {/* Scale Labels */}
          {[40, 70, 180, 400].map((val) => {
            const pt = polarToCartesian(cx, cy, radius + 16, valueToAngle(val));
            return (
              <text
                key={val}
                x={pt.x}
                y={pt.y + 3}
                textAnchor="middle"
                fontSize="9"
                fontFamily="monospace"
                fill="#94a3b8"
              >
                {val}
              </text>
            );
          })}

          {/* Dynamic Needle & Active Marker */}
          {hasReading && (
            <g>
              <line
                x1={needleBase.x}
                y1={needleBase.y}
                x2={needleTip.x}
                y2={needleTip.y}
                stroke={zone.accentHex}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle
                cx={indicatorDot.x}
                cy={indicatorDot.y}
                r="9"
                fill={zone.accentHex}
                opacity="0.22"
              />
              <circle
                cx={indicatorDot.x}
                cy={indicatorDot.y}
                r="5.5"
                fill={zone.accentHex}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {/* Center Hero Value */}
        <div className="-mt-14 flex flex-col items-center text-center">
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-4xl sm:text-5xl font-black tracking-tight font-mono tabular-nums ${zone.textClass}`}
            >
              {roundedGlucose !== null ? roundedGlucose : '--'}
            </span>
            <span className="text-xs font-semibold text-slate-400">mg/dL</span>
          </div>

          <div className="mt-1.5 flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono font-bold text-slate-800">
              {trendArrow}
            </span>
            <span className="font-mono text-slate-600 font-medium">
              {rateOfChange > 0 ? `+${rateOfChange.toFixed(1)}` : rateOfChange.toFixed(1)} mg/dL/min
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
        <span className="text-slate-400">Scale: 40–400 mg/dL</span>
        <span className="font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
          source: &quot;simulation&quot;
        </span>
      </div>
    </section>
  );
}
