'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Dumbbell,
  Activity,
  Flame,
  ShieldAlert,
  CheckCircle2,
  Heart,
  Lock,
  Unlock,
  Clock,
  Footprints,
  Plus,
  TrendingDown,
  AlertCircle,
  Info,
  RefreshCw,
  Sliders,
  Calendar,
  Zap,
  Bike,
  Waves,
  ChevronDown,
  Gauge,
  User
} from 'lucide-react';
import {
  ACTIVE_PATIENT_STORAGE_KEY,
  PATIENT_CHANGED_EVENT,
  DEFAULT_ACTIVE_PATIENT_ID,
  FALLBACK_PATIENTS,
  getPatientMeta,
  getSavedActivePatientId
} from '../../lib/patientContext';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Reference activities with calibrated METs (ADR-010)
const DEFAULT_ACTIVITIES = [
  {
    id: 'brisk_walking',
    name: '30m Brisk Walking',
    category: 'aerobic',
    met: 3.8,
    intensity: 'moderate',
    defaultDuration: 30
  },
  {
    id: 'light_jogging',
    name: '20m Light Jogging',
    category: 'aerobic',
    met: 8.3,
    intensity: 'high',
    defaultDuration: 20
  },
  {
    id: 'cycling_moderate',
    name: '25m Trail / Road Cycling',
    category: 'aerobic',
    met: 6.8,
    intensity: 'moderate',
    defaultDuration: 25
  },
  {
    id: 'swimming_freestyle',
    name: '30m Lap Swimming',
    category: 'full_body',
    met: 7.0,
    intensity: 'high',
    defaultDuration: 30
  },
  {
    id: 'resistance_training',
    name: '20m Dumbbell Resistance',
    category: 'anaerobic',
    met: 5.0,
    intensity: 'moderate',
    defaultDuration: 20
  },
  {
    id: 'gentle_yoga',
    name: '25m Gentle Hatha Yoga',
    category: 'flexibility',
    met: 2.5,
    intensity: 'low',
    defaultDuration: 25
  }
];

function getActivityIconMeta(activityId) {
  switch (activityId) {
    case 'brisk_walking':
      return { Icon: Footprints, tone: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80' };
    case 'light_jogging':
      return { Icon: Zap, tone: 'bg-rose-50 text-rose-600 ring-rose-200/80' };
    case 'cycling_moderate':
      return { Icon: Bike, tone: 'bg-sky-50 text-sky-600 ring-sky-200/80' };
    case 'swimming_freestyle':
      return { Icon: Waves, tone: 'bg-cyan-50 text-cyan-600 ring-cyan-200/80' };
    case 'resistance_training':
      return { Icon: Dumbbell, tone: 'bg-indigo-50 text-indigo-600 ring-indigo-200/80' };
    case 'gentle_yoga':
    default:
      return { Icon: Heart, tone: 'bg-teal-50 text-teal-600 ring-teal-200/80' };
  }
}

function getEffortBars(intensity) {
  if (intensity === 'low') return 1;
  if (intensity === 'high') return 3;
  return 2;
}

function drawdownToAngle(drawdownMgDl) {
  const drop = Math.min(120, Math.max(0, Math.abs(drawdownMgDl)));
  return 180 - (drop / 120) * 180;
}

function polarXY(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
}

function describeDrawdownArc(cx, cy, r, startDrop, endDrop) {
  const start = polarXY(cx, cy, r, drawdownToAngle(startDrop));
  const end = polarXY(cx, cy, r, drawdownToAngle(endDrop));
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

// Local deterministic physiological drawdown calculator (0ms latency preview)
function calculateLocalWorkoutImpact(activityId, duration, intensity, currentGlucose, rateOfChange = 0, weightKg = 70) {
  const g = Math.max(40, Math.min(400, Number(currentGlucose) || 120));
  const roc = Number(rateOfChange || 0);
  const dur = Math.max(5, Math.min(180, Number(duration) || 30));
  const weight = Math.max(40, Math.min(150, Number(weightKg) || 70));

  const metMap = {
    brisk_walking: 3.8,
    light_jogging: 8.3,
    cycling_moderate: 6.8,
    swimming_freestyle: 7.0,
    resistance_training: 5.0,
    gentle_yoga: 2.5
  };
  const met = metMap[activityId] || 3.8;
  const intensityFactor = intensity === 'low' ? 0.7 : intensity === 'high' ? 1.35 : 1.0;

  let safetyStatus = 'safe';
  let isSafe = true;
  let title = 'Safe to Exercise';
  let actionProtocol = 'Glycemic window (90–250 mg/dL) optimal for training.';

  if (g < 90 || (g < 110 && roc < -1.5)) {
    safetyStatus = 'locked_hypo';
    isSafe = false;
    title = 'Exercise Locked: Low Glucose Level';
    actionProtocol = 'DO NOT EXERCISE. Consume 15g fast-acting carbs immediately and wait until steadily >100 mg/dL.';
  } else if (g > 250) {
    safetyStatus = 'caution_hyper';
    if (intensity === 'high') {
      isSafe = false;
      title = 'Strenuous Exercise Locked: High Glucose Alert';
      actionProtocol = 'High-intensity exercise locked (>250 mg/dL). Hydrate and restrict to gentle walking.';
    } else {
      isSafe = true;
      title = 'Exercise Caution: Elevated Blood Sugar';
      actionProtocol = 'Gentle low/moderate movement permitted with hydration.';
    }
  }

  const caloriesBurned = Math.round(met * weight * (dur / 60.0) * 10) / 10;
  const drawdown = isSafe
    ? Math.max(-120, Math.min(0, Math.round(-1.0 * dur * intensityFactor * (met / 3.5) * 10) / 10))
    : 0;

  const projectedPostGlucose = Math.max(40, Math.min(400, Math.round((g + drawdown) * 10) / 10));
  const timeToNadir = dur + 10;

  const trajectory = [];
  for (let min = 0; min <= 120; min += 10) {
    let delta;
    if (min <= timeToNadir) {
      delta = drawdown * Math.sin((Math.PI / 2.0) * (min / Math.max(1, timeToNadir)));
    } else {
      const elapsed = min - timeToNadir;
      const rebound = -drawdown * 0.28 * (1.0 - Math.exp(-elapsed / 40.0));
      delta = drawdown + rebound;
    }
    trajectory.push({
      minute: min,
      projectedGlucose: Math.max(40, Math.min(400, Math.round((g + delta) * 10) / 10)),
      delta: Math.round(delta * 10) / 10
    });
  }

  const needsPreemptiveSnack = isSafe && projectedPostGlucose < 75;

  return {
    activityId,
    durationMinutes: dur,
    intensity,
    met,
    caloriesBurned,
    startGlucose: g,
    estimatedDrawdownMgDl: drawdown,
    timeToNadirMinutes: timeToNadir,
    projectedPostGlucose,
    safetyStatus,
    isSafe,
    safetyTitle: title,
    actionProtocol,
    needsPreemptiveSnack,
    trajectory
  };
}

export default function WorkoutPlannerPage() {
  const [currentGlucose, setCurrentGlucose] = useState(135);
  const [rateOfChange, setRateOfChange] = useState(0.0);
  const [activityId, setActivityId] = useState('brisk_walking');
  const [activityName, setActivityName] = useState('30m Brisk Walking');
  const [intensity, setIntensity] = useState('moderate');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [bodyWeightKg, setBodyWeightKg] = useState(70);
  const [injectSimulation, setInjectSimulation] = useState(true);

  const [loggedActivities, setLoggedActivities] = useState([]);
  const [presetActivities, setPresetActivities] = useState(DEFAULT_ACTIVITIES);
  const [guidelines, setGuidelines] = useState([
    'Verify blood glucose before starting: 90–250 mg/dL safe zone.',
    'Carry 15g of fast-acting simple carbohydrates during sessions.',
    'Add a 15–20g complex carb + protein snack if duration >45 mins.',
    'Hydrate 250ml water every 20 mins; avoid sprints if >250 mg/dL.'
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [selectedPresetId, setSelectedPresetId] = useState('brisk_walking');
  const [activePersonaId, setActivePersonaId] = useState(DEFAULT_ACTIVE_PATIENT_ID);

  const activePatient = useMemo(
    () => getPatientMeta(activePersonaId, FALLBACK_PATIENTS),
    [activePersonaId]
  );

  useEffect(() => {
    const saved = getSavedActivePatientId();
    if (saved) setActivePersonaId(saved);

    let isMounted = true;
    fetch(`${API_BASE}/api/v1/simulator/status`)
      .then((res) => (res.ok ? res.json() : null))
      .then((sData) => {
        if (!isMounted || !sData?.data) return;
        if (sData.data.personaId) {
          setActivePersonaId(sData.data.personaId);
        }
        if (sData.data.latestReading?.glucose) {
          setCurrentGlucose(Math.round(Number(sData.data.latestReading.glucose)));
          if (typeof sData.data.latestReading.rateOfChange === 'number') {
            setRateOfChange(sData.data.latestReading.rateOfChange);
          }
        }
      })
      .catch(() => {});

    const onStorage = (e) => {
      if (e.key === ACTIVE_PATIENT_STORAGE_KEY && e.newValue) {
        setActivePersonaId(e.newValue);
      }
    };
    const onSwitch = (e) => {
      if (e?.detail?.personaId) {
        setActivePersonaId(e.detail.personaId);
      }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(PATIENT_CHANGED_EVENT, onSwitch);
    return () => {
      isMounted = false;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(PATIENT_CHANGED_EVENT, onSwitch);
    };
  }, []);

  const localPrediction = useMemo(() => {
    return calculateLocalWorkoutImpact(
      activityId,
      durationMinutes,
      intensity,
      currentGlucose,
      rateOfChange,
      bodyWeightKg
    );
  }, [activityId, durationMinutes, intensity, currentGlucose, rateOfChange, bodyWeightKg]);

  const fetchData = useCallback(async () => {
    try {
      const logsRes = await fetch(`${API_BASE}/api/v1/activity/logs?userId=${encodeURIComponent(activePatient.userId)}`);
      if (logsRes.ok) {
        const logsJson = await logsRes.json();
        if (logsJson.data && Array.isArray(logsJson.data)) {
          setLoggedActivities(logsJson.data);
        }
      }
    } catch {
      // Retain existing
    }

    try {
      const actRes = await fetch(`${API_BASE}/api/v1/activity/activities`);
      if (actRes.ok) {
        const actJson = await actRes.json();
        if (actJson.data && Array.isArray(actJson.data) && actJson.data.length > 0) {
          setPresetActivities(actJson.data);
        }
      }
    } catch {
      // Retain defaults
    }

    try {
      const recRes = await fetch(`${API_BASE}/api/v1/activity/recommendations`);
      if (recRes.ok) {
        const recJson = await recRes.json();
        if (recJson.data?.guidelines) {
          setGuidelines(recJson.data.guidelines);
        }
      }
    } catch {
      // Retain defaults
    }
  }, [activePatient.userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSelectPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setActivityId(preset.id);
    setActivityName(preset.name);
    setIntensity(preset.intensity || 'moderate');
    setDurationMinutes(preset.defaultDuration || 30);
    setStatusMessage({
      type: 'info',
      text: `Loaded preset: ${preset.name}. Drawdown preview updated.`
    });
  };

  const handleLogWorkout = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusMessage(null);

    const payload = {
      userId: activePatient.userId,
      activityType: activityId,
      name: activityName.trim() || 'Physical Activity',
      intensity,
      durationMinutes: Number(durationMinutes),
      startGlucose: Number(currentGlucose),
      rateOfChange: Number(rateOfChange),
      bodyWeightKg: Number(bodyWeightKg),
      injectSimulationEvent: injectSimulation
    };

    try {
      const response = await fetch(`${API_BASE}/api/v1/activity/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const savedAct = result.data?.activity || {
          ...payload,
          _id: 'local_' + Date.now(),
          estimatedDrawdownMgDl: localPrediction.estimatedDrawdownMgDl,
          projectedPostGlucose: localPrediction.projectedPostGlucose,
          caloriesBurned: localPrediction.caloriesBurned,
          safetyStatus: localPrediction.safetyStatus,
          timestamp: new Date().toISOString()
        };

        setLoggedActivities((prev) => [savedAct, ...prev]);
        setStatusMessage({
          type: localPrediction.isSafe ? 'success' : 'error',
          text: localPrediction.isSafe
            ? `Workout "${activityName}" logged! Drawdown: ${localPrediction.estimatedDrawdownMgDl} mg/dL.`
            : `Exercise logged with Safety Warning: ${localPrediction.safetyTitle}`
        });
      } else {
        const localAct = {
          ...payload,
          _id: 'local_' + Date.now(),
          estimatedDrawdownMgDl: localPrediction.estimatedDrawdownMgDl,
          projectedPostGlucose: localPrediction.projectedPostGlucose,
          caloriesBurned: localPrediction.caloriesBurned,
          safetyStatus: localPrediction.safetyStatus,
          timestamp: new Date().toISOString()
        };
        setLoggedActivities((prev) => [localAct, ...prev]);
        setStatusMessage({
          type: localPrediction.isSafe ? 'success' : 'error',
          text: `Workout "${activityName}" recorded locally. Drawdown: ${localPrediction.estimatedDrawdownMgDl} mg/dL.`
        });
      }
    } catch {
      const fallbackAct = {
        ...payload,
        _id: 'local_' + Date.now(),
        estimatedDrawdownMgDl: localPrediction.estimatedDrawdownMgDl,
        projectedPostGlucose: localPrediction.projectedPostGlucose,
        caloriesBurned: localPrediction.caloriesBurned,
        safetyStatus: localPrediction.safetyStatus,
        timestamp: new Date().toISOString()
      };
      setLoggedActivities((prev) => [fallbackAct, ...prev]);
      setStatusMessage({
        type: localPrediction.isSafe ? 'success' : 'error',
        text: `Workout "${activityName}" recorded in local session. Drawdown: ${localPrediction.estimatedDrawdownMgDl} mg/dL.`
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Threshold bar calculations (40 - 400 scale)
  const glucoseMarkerPct = Math.max(2, Math.min(98, ((Number(currentGlucose) - 40) / 360) * 100));
  const hypoZonePct = ((90 - 40) / 360) * 100; // ~13.9%
  const safeZonePct = ((250 - 90) / 360) * 100; // ~44.4%
  const hyperZonePct = 100 - hypoZonePct - safeZonePct;

  // Drawdown gauge geometry
  const dCx = 100;
  const dCy = 92;
  const dR = 72;
  const dropAngle = drawdownToAngle(localPrediction.estimatedDrawdownMgDl);
  const dropDot = polarXY(dCx, dCy, dR, dropAngle);
  const dropTip = polarXY(dCx, dCy, dR - 12, dropAngle);
  const dropBase = polarXY(dCx, dCy, 28, dropAngle);

  // Calorie ring progress (capped around 500 kcal)
  const calR = 32;
  const calC = 2 * Math.PI * calR;
  const calRatio = Math.min(1, localPrediction.caloriesBurned / 400);
  const calDash = calRatio * calC;

  const isLockedHypo = localPrediction.safetyStatus === 'locked_hypo';
  const isCautionHyper = localPrediction.safetyStatus === 'caution_hyper';

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Compact 1-Row Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
                <Dumbbell className="w-3 h-3" aria-hidden="true" />
                Module M6
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                Clinical Safety Interlocks
              </span>
              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                source: simulation
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                <User className="w-3 h-3" aria-hidden="true" />
                {activePatient.id} &bull; {activePatient.patientName}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              AI Workout Planner &amp; Glycemic Safety Engine
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Visual pre-workout safety dial, MET effort meters &amp; drawdown studio.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              Patient Dashboard
            </Link>
            <Link
              href="/diet"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
            >
              <Footprints className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              Diet Planner
            </Link>
          </div>
        </div>

        {/* Hero Visual Safety Interlock Dial + 40-400 Threshold Zone Bar */}
        <section
          className={`rounded-2xl p-5 border shadow-sm transition-colors space-y-4 ${
            isLockedHypo
              ? 'bg-gradient-to-br from-rose-50 to-white border-rose-300 text-rose-950'
              : isCautionHyper
              ? 'bg-gradient-to-br from-amber-50 to-white border-amber-300 text-amber-950'
              : 'bg-gradient-to-br from-emerald-50 to-white border-emerald-300 text-emerald-950'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Visual Traffic-Light Status Dial */}
              <div
                className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-sm text-white ${
                  isLockedHypo ? 'bg-rose-600' : isCautionHyper ? 'bg-amber-600' : 'bg-emerald-600'
                }`}
              >
                {isLockedHypo ? (
                  <Lock className="w-5 h-5" aria-hidden="true" />
                ) : isCautionHyper ? (
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Unlock className="w-5 h-5" aria-hidden="true" />
                )}
                <span className="text-[10px] font-black tracking-widest mt-0.5">
                  {isLockedHypo ? 'LOCKED' : isCautionHyper ? 'CAUTION' : 'GO'}
                </span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      isLockedHypo
                        ? 'bg-rose-200 text-rose-900'
                        : isCautionHyper
                        ? 'bg-amber-200 text-amber-900'
                        : 'bg-emerald-200 text-emerald-900'
                    }`}
                  >
                    {isLockedHypo
                      ? 'Clinical Lockout Active'
                      : isCautionHyper
                      ? 'Elevated Sugar Caution'
                      : 'Interlock Disengaged'}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-700 bg-white/80 px-2 py-0.5 rounded border border-slate-200">
                    Baseline: {currentGlucose} mg/dL {rateOfChange !== 0 ? `(${rateOfChange > 0 ? '+' : ''}${rateOfChange})` : ''}
                  </span>
                </div>

                <h2 className="text-lg font-bold tracking-tight">{localPrediction.safetyTitle}</h2>
                <p className="text-xs mt-0.5 opacity-90">{localPrediction.actionProtocol}</p>
              </div>
            </div>

            {/* Scenario Switcher Buttons */}
            <div className="bg-white/90 rounded-xl p-3 border border-slate-200/80 shrink-0 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Simulate Pre-Workout Glucose Scenario
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentGlucose(135);
                    setRateOfChange(0.0);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    currentGlucose === 135
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Safe (135 mg/dL)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentGlucose(78);
                    setRateOfChange(-0.5);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    currentGlucose === 78
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Low / Hypo (78 mg/dL)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentGlucose(105);
                    setRateOfChange(-2.2);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    currentGlucose === 105 && rateOfChange < -1.5
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Rapid Fall (105 mg/dL, -2.2)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentGlucose(265);
                    setRateOfChange(0.5);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    currentGlucose === 265
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  High / Ketone Caution (265 mg/dL)
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal 40-400 mg/dL Safety Threshold Bar */}
          <div
            data-testid="workout-threshold-bar"
            role="img"
            aria-label={`Glucose safety zone meter: current glucose ${currentGlucose} mg/dL relative to 90 mg/dL hypo lockout and 250 mg/dL hyper caution`}
            className="bg-white/90 rounded-xl p-3 border border-slate-200/80 space-y-1.5"
          >
            <div className="relative h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
              <div style={{ width: `${hypoZonePct}%` }} className="bg-rose-500 h-full" title="Hypo Lockout (<90)" />
              <div style={{ width: `${safeZonePct}%` }} className="bg-emerald-500 h-full" title="Safe Training Zone (90-250)" />
              <div style={{ width: `${hyperZonePct}%` }} className="bg-amber-500 h-full" title="Ketone Caution (>250)" />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-slate-900 border-2 border-white shadow-md transition-all"
                style={{ left: `${glucoseMarkerPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span className="text-rose-700 font-bold">40–89: Hypo Lockout</span>
              <span className="text-emerald-700 font-bold">90–250: Safe Zone</span>
              <span className="text-amber-700 font-bold">251–400: Caution</span>
            </div>
          </div>
        </section>

        {/* Status Toast Banner */}
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center justify-between border shadow-xs ${
              statusMessage.type === 'error'
                ? 'bg-rose-50 text-rose-900 border-rose-200'
                : statusMessage.type === 'info'
                ? 'bg-sky-50 text-sky-900 border-sky-200'
                : 'bg-emerald-50 text-emerald-900 border-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
              ) : statusMessage.type === 'info' ? (
                <Info className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-slate-500 hover:text-slate-700 ml-4 font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Section 1: Visual Workout Presets with Effort Bars */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              1-Click Calibrated Workout Presets
            </h2>
            <span className="text-[11px] font-mono font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {presetActivities.length} routines
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {presetActivities.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              const { Icon, tone } = getActivityIconMeta(preset.id);
              const bars = getEffortBars(preset.intensity);
              const barColor =
                preset.intensity === 'low'
                  ? 'bg-emerald-500'
                  : preset.intensity === 'high'
                  ? 'bg-rose-500'
                  : 'bg-indigo-500';
              const intensityBadge =
                preset.intensity === 'low'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : preset.intensity === 'moderate'
                  ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                  : 'bg-rose-100 text-rose-800 border-rose-200';

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 hover:shadow-md ${
                    isSelected
                      ? 'border-indigo-600 bg-gradient-to-br from-indigo-50/60 to-white ring-2 ring-indigo-500/20 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center shrink-0 ${tone}`}>
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-900 line-clamp-1 block">
                          {preset.name}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          {preset.category}
                        </span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 border ${intensityBadge}`}>
                      {preset.intensity}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] font-mono text-slate-600">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">MET {preset.met}</span>
                      <span>&bull; {preset.defaultDuration || 30}m</span>
                    </div>

                    {/* 3-Bar Visual Effort Signal Meter */}
                    <div
                      data-testid="effort-signal-meter"
                      className="inline-flex items-end gap-0.5 h-3.5"
                      title={`Effort level: ${preset.intensity}`}
                    >
                      {[1, 2, 3].map((lvl) => (
                        <span
                          key={lvl}
                          className={`w-1.5 rounded-xs ${
                            lvl === 1 ? 'h-1.5' : lvl === 2 ? 'h-2.5' : 'h-3.5'
                          } ${lvl <= bars ? barColor : 'bg-slate-200'}`}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Custom Form (6 cols) + Visual Exercise Impact Studio (6 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Custom Workout Form (6 cols) */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                Custom Workout Planning &amp; Simulation
              </h2>
              <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                MET Kinetics
              </span>
            </div>

            <form onSubmit={handleLogWorkout} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="workout-title" className="block text-xs font-semibold text-slate-700">
                    Workout Session Title <span className="text-rose-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="workout-title"
                    name="activityName"
                    type="text"
                    required
                    value={activityName}
                    onChange={(e) => setActivityName(e.target.value)}
                    placeholder="e.g. Afternoon Lakeside Jog"
                    className="w-full min-h-[42px] px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="workout-activity-type" className="block text-xs font-semibold text-slate-700">
                    Activity Type
                  </label>
                  <select
                    id="workout-activity-type"
                    name="activityId"
                    value={activityId}
                    onChange={(e) => {
                      setActivityId(e.target.value);
                      const match = presetActivities.find((a) => a.id === e.target.value);
                      if (match) setActivityName(match.name);
                    }}
                    className="w-full min-h-[42px] px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 bg-white"
                  >
                    {presetActivities.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Exertion Intensity Chips with Visual Bars */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700">
                  Workout Exertion Intensity
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'low', label: 'Low', bars: 1, color: 'bg-emerald-500' },
                    { id: 'moderate', label: 'Moderate', bars: 2, color: 'bg-indigo-500' },
                    { id: 'high', label: 'High', bars: 3, color: 'bg-rose-500' }
                  ].map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => setIntensity(level.id)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                        intensity === level.id
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 text-indigo-950 shadow-2xs'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="text-xs font-bold">{level.label}</span>
                      <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                        {[1, 2, 3].map((b) => (
                          <span
                            key={b}
                            className={`w-1 rounded-xs ${b === 1 ? 'h-1.5' : b === 2 ? 'h-2.5' : 'h-3.5'} ${
                              b <= level.bars ? level.color : 'bg-slate-300'
                            }`}
                          />
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration Slider */}
              <div className="space-y-1.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between">
                  <label htmlFor="workout-duration" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    Duration
                  </label>
                  <span className="text-xs font-bold text-indigo-900 bg-indigo-100/80 px-2 py-0.5 rounded font-mono">
                    {durationMinutes} min
                  </span>
                </div>
                <input
                  id="workout-duration"
                  name="durationMinutes"
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              {/* Starting Glucose & Body Weight */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label htmlFor="workout-glucose" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    Pre-Workout Glucose
                  </label>
                  <div className="relative">
                    <input
                      id="workout-glucose"
                      name="currentGlucose"
                      type="number"
                      min="40"
                      max="400"
                      value={currentGlucose}
                      onChange={(e) => setCurrentGlucose(Number(e.target.value))}
                      className="w-full min-h-[40px] px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-semibold">mg/dL</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="workout-weight" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                    Body Weight
                  </label>
                  <div className="relative">
                    <input
                      id="workout-weight"
                      name="bodyWeightKg"
                      type="number"
                      min="40"
                      max="150"
                      value={bodyWeightKg}
                      onChange={(e) => setBodyWeightKg(Number(e.target.value))}
                      className="w-full min-h-[40px] px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-semibold">kg</span>
                  </div>
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between flex-wrap gap-3">
                <label htmlFor="workout-bridge-toggle" className="inline-flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
                  <input
                    id="workout-bridge-toggle"
                    name="injectSimulation"
                    type="checkbox"
                    checked={injectSimulation}
                    onChange={(e) => setInjectSimulation(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                  />
                  <span>
                    Trigger <code className="bg-slate-100 px-1 py-0.5 rounded text-[11px] text-slate-800">exercise</code> event on Virtual CGM
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isLoading || (!localPrediction.isSafe && isLockedHypo)}
                  className={`w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white shadow-sm transition-all ${
                    !localPrediction.isSafe && isLockedHypo
                      ? 'bg-slate-400 cursor-not-allowed opacity-75'
                      : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      Evaluating...
                    </>
                  ) : !localPrediction.isSafe && isLockedHypo ? (
                    <>
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      Locked: Hypoglycemia Countermeasure Required
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Log Workout Session &amp; Apply Drawdown
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Visual Exercise Impact Studio (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  Exercise Glycemic Impact
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    isLockedHypo
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : isCautionHyper
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isLockedHypo ? 'bg-rose-500' : isCautionHyper ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    aria-hidden="true"
                  />
                  {isLockedHypo ? 'Hypo Lockout' : isCautionHyper ? 'Hyper Caution' : 'Safe Exertion'}
                </span>
              </div>

              {/* Dual Visual Gauges: Drawdown Dial + Calorie Burn Ring */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  data-testid="workout-drawdown-gauge"
                  className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/70 p-3.5 flex flex-col items-center justify-between text-center"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Estimated Glucose Drawdown
                  </span>

                  <svg
                    viewBox="0 0 200 108"
                    className="w-full max-w-[190px] mt-1 overflow-visible"
                    role="img"
                    aria-label={`Glucose drawdown dial showing ${localPrediction.estimatedDrawdownMgDl} mg/dL, projected nadir ${localPrediction.projectedPostGlucose} mg/dL`}
                  >
                    <path d={describeDrawdownArc(dCx, dCy, dR, 0, 120)} fill="none" stroke="#f1f5f9" strokeWidth="12" strokeLinecap="round" />
                    <path d={describeDrawdownArc(dCx, dCy, dR, 0, 35)} fill="none" stroke="#10b981" strokeWidth="10" />
                    <path d={describeDrawdownArc(dCx, dCy, dR, 35, 70)} fill="none" stroke="#6366f1" strokeWidth="10" />
                    <path d={describeDrawdownArc(dCx, dCy, dR, 70, 120)} fill="none" stroke="#f43f5e" strokeWidth="10" />
                    <line
                      x1={dropBase.x}
                      y1={dropBase.y}
                      x2={dropTip.x}
                      y2={dropTip.y}
                      stroke={localPrediction.isSafe ? '#4f46e5' : '#94a3b8'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx={dropDot.x} cy={dropDot.y} r="7" fill="#4f46e5" opacity="0.2" />
                    <circle cx={dropDot.x} cy={dropDot.y} r="4.5" fill={localPrediction.isSafe ? '#4f46e5' : '#94a3b8'} stroke="#ffffff" strokeWidth="1.5" />
                  </svg>

                  <div className="-mt-8">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className={`text-3xl font-black font-mono ${localPrediction.isSafe ? 'text-indigo-600' : 'text-slate-400'}`}>
                        {localPrediction.estimatedDrawdownMgDl}
                      </span>
                      <span className="text-xs font-bold text-slate-500">mg/dL</span>
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 font-mono font-semibold text-[11px]">
                      {localPrediction.startGlucose} &rarr; {localPrediction.projectedPostGlucose} mg/dL
                    </div>
                  </div>
                </div>

                {/* Calorie Burn Mini Ring */}
                <div
                  data-testid="workout-calorie-ring"
                  className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/70 p-3.5 flex flex-col items-center justify-between text-center"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
                    Energy Burn
                  </span>

                  <div className="relative w-24 h-24 my-1">
                    <svg
                      viewBox="0 0 80 80"
                      className="w-full h-full -rotate-90"
                      role="img"
                      aria-label={`Calorie burn ring showing ${localPrediction.caloriesBurned} kcal`}
                    >
                      <circle cx="40" cy="40" r={calR} fill="none" stroke="#f1f5f9" strokeWidth="8" />
                      <circle
                        cx="40"
                        cy="40"
                        r={calR}
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${calDash} ${calC}`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-base font-black font-mono text-slate-900 leading-none">
                        {localPrediction.caloriesBurned}
                      </span>
                      <span className="text-[9px] font-semibold text-slate-500 mt-0.5">kcal</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                      MET {localPrediction.met}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-800 border border-orange-200 font-semibold">
                      {durationMinutes} mins
                    </span>
                  </div>
                </div>
              </div>

              {localPrediction.needsPreemptiveSnack && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 flex items-center gap-2 text-xs text-amber-950 font-medium">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>
                    Projected nadir drops below 75 mg/dL &mdash; take a 15–20g carb snack 15 min prior.
                  </span>
                </div>
              )}

              {/* 2-Hour Drawdown & Recovery Curve */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                  <span className="font-bold text-slate-800">2-Hour Drawdown &amp; Recovery Curve</span>
                  <span className="text-[10px] font-mono text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    70 mg/dL Floor
                  </span>
                </div>

                <div className="w-full h-24 relative flex items-end">
                  <svg
                    className="w-full h-full overflow-visible"
                    viewBox="0 0 120 60"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label="2-hour workout glucose drawdown and recovery curve"
                  >
                    <defs>
                      <linearGradient id="workoutGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.0" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0.26" />
                      </linearGradient>
                    </defs>
                    {/* Baseline line + danger floor band */}
                    <line x1="0" y1="15" x2="120" y2="15" stroke="#cbd5e1" strokeDasharray="3 3" strokeWidth="1" />
                    <rect x="0" y="48" width="120" height="12" fill="#f43f5e" fillOpacity="0.08" />

                    {localPrediction.trajectory.length > 0 && (
                      <>
                        <path
                          d={`M 0 15 ${localPrediction.trajectory
                            .map((p) => {
                              const x = (p.minute / 120) * 120;
                              const y = 15 - (p.delta / -120) * -38;
                              return `L ${x.toFixed(1)} ${y.toFixed(1)}`;
                            })
                            .join(' ')} L 120 15 Z`}
                          fill="url(#workoutGradient)"
                        />
                        <path
                          d={`M 0 15 ${localPrediction.trajectory
                            .map((p) => {
                              const x = (p.minute / 120) * 120;
                              const y = 15 - (p.delta / -120) * -38;
                              return `L ${x.toFixed(1)} ${y.toFixed(1)}`;
                            })
                            .join(' ')}`}
                          fill="none"
                          stroke={localPrediction.isSafe ? '#4f46e5' : '#94a3b8'}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </svg>
                </div>

                <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-mono">
                  <span>0m (Start)</span>
                  <span>{durationMinutes}m (End)</span>
                  <span className="font-bold text-slate-600">{localPrediction.timeToNadirMinutes}m (Nadir)</span>
                  <span>120m (Recovery)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Connected 4-Step Rule of 15 Flow Tiles & ADA Guidelines */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-rose-950 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600" aria-hidden="true" />
              Hypoglycemia Emergency Protocol: The Rule of 15
            </h2>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              ADA Standards
            </span>
          </div>

          {/* Connected 4-Step Visual Flow */}
          <div className="relative">
            <div aria-hidden="true" className="hidden lg:block absolute top-7 left-12 right-12 h-0.5 bg-rose-200" />
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
              {[
                {
                  step: '01',
                  title: 'Stop Immediately',
                  detail: 'Halt activity if glucose <90 mg/dL or feeling shaky.',
                  Icon: Lock
                },
                {
                  step: '02',
                  title: '15g Fast Carbs',
                  detail: 'Consume 15g of fast-acting simple carbohydrates (juice or glucose tabs).',
                  Icon: Zap
                },
                {
                  step: '03',
                  title: 'Wait 15 Minutes',
                  detail: 'Rest seated while simple sugars absorb.',
                  Icon: Clock
                },
                {
                  step: '04',
                  title: 'Recheck Glucose',
                  detail: 'Repeat 15g carbs if still under 100 mg/dL.',
                  Icon: Gauge
                }
              ].map((item) => {
                const StepIcon = item.Icon;
                return (
                  <li
                    key={item.step}
                    className="rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50/50 to-white p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-rose-600 text-white text-xs font-black font-mono flex items-center justify-center ring-4 ring-white">
                        {item.step}
                      </span>
                      <StepIcon className="w-4 h-4 text-rose-600" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold text-rose-950">{item.title}</span>
                    <span className="text-[11px] text-rose-900 leading-snug">{item.detail}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs text-slate-700 pt-1">
            {guidelines.map((g, idx) => (
              <li key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-snug">{g}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Section 4: Logged Workout History */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              Logged Workout History &amp; Telemetry Log
            </h2>
            <span className="text-[11px] font-mono font-semibold text-slate-500">
              {loggedActivities.length} recorded sessions
            </span>
          </div>

          {loggedActivities.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
              <Dumbbell className="w-7 h-7 text-slate-300 mx-auto mb-2" aria-hidden="true" />
              <p className="text-xs font-semibold text-slate-700">No Workouts Logged Yet</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pick a preset above or configure a custom session.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                    <th scope="col" className="py-2.5 px-3">Session Title</th>
                    <th scope="col" className="py-2.5 px-3">Intensity</th>
                    <th scope="col" className="py-2.5 px-3">Duration</th>
                    <th scope="col" className="py-2.5 px-3">Calories</th>
                    <th scope="col" className="py-2.5 px-3">Pre-Glucose</th>
                    <th scope="col" className="py-2.5 px-3">Estimated Drawdown</th>
                    <th scope="col" className="py-2.5 px-3">Post-Nadir</th>
                    <th scope="col" className="py-2.5 px-3">Safety Status</th>
                    <th scope="col" className="py-2.5 px-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loggedActivities.map((act, index) => {
                    const isHypo = act.safetyStatus === 'locked_hypo';
                    const isHyper = act.safetyStatus === 'caution_hyper';
                    const formattedTime = act.timestamp
                      ? new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : 'Just now';

                    return (
                      <tr key={act._id || index} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-900">{act.name}</td>
                        <td className="py-3 px-3 uppercase text-[10px] font-bold text-slate-500">{act.intensity}</td>
                        <td className="py-3 px-3 font-mono text-slate-700">{act.durationMinutes} mins</td>
                        <td className="py-3 px-3 font-mono text-slate-700">{act.caloriesBurned || 0} kcal</td>
                        <td className="py-3 px-3 font-mono text-slate-900 font-semibold">{act.startGlucose} mg/dL</td>
                        <td className="py-3 px-3 font-bold font-mono text-indigo-700">{act.estimatedDrawdownMgDl || 0} mg/dL</td>
                        <td className="py-3 px-3 font-mono text-slate-800">~{act.projectedPostGlucose || act.startGlucose} mg/dL</td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isHypo
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : isHyper
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isHypo ? 'bg-rose-500' : isHyper ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              aria-hidden="true"
                            />
                            {isHypo ? 'Hypo Lock' : isHyper ? 'Caution' : 'Safe'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-500 text-[11px] whitespace-nowrap">{formattedTime}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Bottom Collapsible Simulation Boundary Notice (ADR-007 / ADR-010) */}
        <details className="group bg-amber-50/80 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900 shadow-2xs">
          <summary className="flex items-center justify-between gap-2 cursor-pointer select-none list-none">
            <span className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <strong className="font-bold text-amber-950">
                Non-Clinical Exercise Simulation Boundary (ADR-007 / ADR-010)
              </strong>
              <span>
                &mdash; Software-based educational simulation prototype; MET modeling only, not prescriptive medical clearance.
              </span>
            </span>
            <ChevronDown className="w-4 h-4 text-amber-700 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="mt-2 pt-2 border-t border-amber-200/80 leading-relaxed text-[11px] text-amber-900">
            This activity planner models metabolic glucose drawdown using ADA-referenced MET equations (`source: &quot;simulation&quot;`). It does <strong>NOT</strong> provide cardiac stress testing or insulin basal adjustments. Always carry emergency fast-acting glucose and consult your physician before changing exercise regimens.
          </p>
        </details>
      </div>
    </div>
  );
}
