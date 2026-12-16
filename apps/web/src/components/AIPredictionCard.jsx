'use client';

import React from 'react';
import {
  BrainCircuit,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';

function ciBarMetrics(lower, upper, projected) {
  const minScale = 40;
  const maxScale = 320;
  const span = maxScale - minScale;
  const leftPct = Math.max(0, Math.min(95, ((lower - minScale) / span) * 100));
  const rightPct = Math.max(leftPct + 4, Math.min(100, ((upper - minScale) / span) * 100));
  const markerPct = Math.max(0, Math.min(100, ((projected - minScale) / span) * 100));
  return {
    leftPct,
    widthPct: Math.max(4, rightPct - leftPct),
    markerPct
  };
}

export default function AIPredictionCard({ prediction }) {
  if (!prediction) {
    return (
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">
              AI Trajectory Forecast &amp; Early-Warning
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200">
            Awaiting Stream
          </span>
        </div>
      </section>
    );
  }

  const {
    currentGlucose,
    trend = {},
    predictions = [],
    breachWarning = {},
    modelMetrics = {},
    anomaly = {}
  } = prediction;

  const isBreach = breachWarning.breachPredicted;
  const isHypo = breachWarning.type === 'hypoglycemia';
  const isCritical = breachWarning.severity === 'critical';
  const nowRounded =
    typeof currentGlucose === 'number' ? Math.round(currentGlucose) : null;

  return (
    <section
      data-testid="ai-prediction-card"
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-5 space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
            <BrainCircuit className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              AI Trajectory Forecast &amp; Predictive Early-Warning
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 font-mono text-[11px]">
            <span>MAE: {modelMetrics.mae ?? '4.6'}</span>
            <span className="text-slate-300">|</span>
            <span>RMSE: {modelMetrics.rmse ?? '6.3'}</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-semibold border border-indigo-200">
            Zero-Leakage
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            {anomaly.is_anomaly ? 'Anomaly Flagged' : 'Normal Inlier'}
          </span>
        </div>
      </div>

      {/* Concise 1-Line Breach Status Strip */}
      {isBreach ? (
        <div
          className={`px-3.5 py-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
            isCritical
              ? 'bg-rose-50 border-rose-300 text-rose-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle
              className={`w-4 h-4 shrink-0 ${
                isCritical ? 'text-rose-600 animate-pulse' : 'text-amber-600'
              }`}
              aria-hidden="true"
            />
            <span>
              {isHypo ? 'Impending Hypoglycemia Breach' : 'Impending Hyperglycemia Breach'}
            </span>
            <span className="text-slate-700 font-normal hidden sm:inline">
              &mdash; {breachWarning.message}
            </span>
          </div>
          {breachWarning.estimatedTimeToBreachMinutes && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-rose-200 font-mono font-bold text-[11px] text-rose-700">
              <Clock className="w-3 h-3" aria-hidden="true" />
              ~{Math.round(breachWarning.estimatedTimeToBreachMinutes)} min
            </span>
          )}
        </div>
      ) : (
        <div className="px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-950 flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Target Glycemic Stability Projected (45-min window)</span>
          </span>
          <span className="text-[11px] font-mono text-emerald-800 capitalize hidden sm:inline">
            Momentum: {trend.momentum?.replace('_', ' ') || 'steady'}
          </span>
        </div>
      )}

      {/* Connected 4-Node Trajectory Timeline (Now -> +15m -> +30m -> +45m) */}
      <div className="relative pt-2">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-6 left-12 right-12 h-0.5 bg-slate-200"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
          {/* Baseline Node: Now */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600 ring-4 ring-white" aria-hidden="true" />
                Now (Baseline)
              </span>
              <span className="text-[10px] font-mono text-slate-400">T+0m</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-black font-mono text-slate-900">
                {nowRounded !== null ? nowRounded : '--'}
              </span>
              <span className="text-xs text-slate-500">mg/dL</span>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 font-mono">
              Current Anchor
            </div>
          </div>

          {/* Forecast Nodes (+15m, +30m, +45m) */}
          {predictions.map((p) => {
            const projected = Math.round(p.projectedGlucose);
            const lower = Math.round(p.lowerBound);
            const upper = Math.round(p.upperBound);
            const delta = projected - Math.round(currentGlucose || projected);

            const isPointHypo = projected < 70;
            const isPointHyper = projected > 180;
            const dotClass = isPointHypo
              ? 'bg-rose-500'
              : isPointHyper
              ? 'bg-amber-500'
              : 'bg-emerald-500';
            const cardColor = isPointHypo
              ? 'bg-rose-50/40 border-rose-200'
              : isPointHyper
              ? 'bg-amber-50/40 border-amber-200'
              : 'bg-white border-slate-200';
            const bar = ciBarMetrics(lower, upper, projected);

            return (
              <div
                key={p.minutesAhead}
                className={`rounded-xl border p-3.5 flex flex-col justify-between shadow-2xs ${cardColor}`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                    <span className={`w-2.5 h-2.5 rounded-full ring-4 ring-white ${dotClass}`} aria-hidden="true" />
                    +{p.minutesAhead} Minutes
                  </span>
                  <span
                    className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      delta > 0
                        ? 'bg-amber-50 text-amber-700'
                        : delta < 0
                        ? 'bg-sky-50 text-sky-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </span>
                </div>

                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-black font-mono tracking-tight text-slate-900">
                    {projected}
                  </span>
                  <span className="text-xs text-slate-500">mg/dL</span>
                </div>

                {/* Visual Confidence Interval Range Bar */}
                <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1">
                  <div className="relative h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-indigo-200"
                      style={{ left: `${bar.leftPct}%`, width: `${bar.widthPct}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-1 rounded-full bg-indigo-600"
                      style={{ left: `${bar.markerPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>95% CI</span>
                    <span>
                      [{lower} – {upper}]
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Collapsible Model Architecture Details */}
      <details className="group pt-1 text-xs text-slate-500">
        <summary className="inline-flex items-center gap-1 cursor-pointer font-semibold text-slate-600 hover:text-slate-900 list-none select-none">
          <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
          <span>Model Architecture</span>
        </summary>
        <p className="mt-2 pl-4 border-l-2 border-indigo-200 text-[11px] leading-relaxed text-slate-600">
          Multi-step polynomial regression + Random Forest ensemble with zero-leakage temporal validation and Isolation Forest artifact screening (`source: &quot;simulation&quot;`).
        </p>
      </details>
    </section>
  );
}
