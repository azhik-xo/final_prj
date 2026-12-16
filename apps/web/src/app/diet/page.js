'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Utensils,
  Apple,
  Sparkles,
  Plus,
  Clock,
  Flame,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  TrendingUp,
  Activity,
  Info,
  Wheat,
  Beef,
  Droplet,
  Layers,
  RefreshCw,
  AlertCircle,
  Zap,
  Sliders,
  Calendar,
  Coffee,
  Salad,
  Soup,
  Sandwich,
  CupSoda,
  PieChart,
  ChevronDown,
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

// Standard diabetic reference presets (ADR-009 / M5)
const DEFAULT_PRESETS = [
  {
    id: 'oatmeal_almonds',
    name: 'Steel-Cut Oatmeal with Almonds',
    category: 'breakfast',
    mealType: 'breakfast',
    carbs: 32,
    protein: 8,
    fat: 7,
    fiber: 6,
    glycemicIndex: 42,
    calories: 220,
    giCategory: 'low'
  },
  {
    id: 'brown_rice_bowl',
    name: 'Brown Rice Veggie Bowl with Tofu',
    category: 'lunch',
    mealType: 'lunch',
    carbs: 45,
    protein: 14,
    fat: 6,
    fiber: 7,
    glycemicIndex: 50,
    calories: 290,
    giCategory: 'low'
  },
  {
    id: 'grilled_chicken_salad',
    name: 'Mediterranean Grilled Chicken Salad',
    category: 'dinner',
    mealType: 'dinner',
    carbs: 8,
    protein: 28,
    fat: 9,
    fiber: 4,
    glycemicIndex: 20,
    calories: 230,
    giCategory: 'low'
  },
  {
    id: 'dosa_sambar',
    name: 'Traditional Dosa with Veggie Sambar',
    category: 'breakfast',
    mealType: 'breakfast',
    carbs: 52,
    protein: 9,
    fat: 8,
    fiber: 5,
    glycemicIndex: 62,
    calories: 320,
    giCategory: 'medium'
  },
  {
    id: 'white_bread_jam',
    name: 'White Toast with Fruit Jam',
    category: 'breakfast',
    mealType: 'breakfast',
    carbs: 50,
    protein: 4,
    fat: 4,
    fiber: 1,
    glycemicIndex: 78,
    calories: 250,
    giCategory: 'high'
  },
  {
    id: 'sweet_soda',
    name: 'Regular Carbonated Soda (330ml)',
    category: 'snack',
    mealType: 'snack',
    carbs: 39,
    protein: 0,
    fat: 0,
    fiber: 0,
    glycemicIndex: 85,
    calories: 150,
    giCategory: 'high'
  }
];

const DEFAULT_SWAPS = [
  {
    originalFood: 'Polished White Rice',
    originalGi: 73,
    recommendedSwap: 'Brown Basmati or Quinoa',
    recommendedGi: 45,
    glycemicBenefit: 'Reduces peak post-meal spike by ~28 mg/dL',
    fiberIncreaseGrams: 5.0
  },
  {
    originalFood: 'White Bread / Bagels',
    originalGi: 78,
    recommendedSwap: 'Sprouted Whole Grain or Sourdough',
    recommendedGi: 48,
    glycemicBenefit: 'Reduces peak spike by ~22 mg/dL',
    fiberIncreaseGrams: 4.5
  },
  {
    originalFood: 'Regular Sugary Soda',
    originalGi: 85,
    recommendedSwap: 'Lemon-Mint Sparkling Water',
    recommendedGi: 0,
    glycemicBenefit: 'Prevents steep +45-60 mg/dL rapid spike',
    fiberIncreaseGrams: 0.0
  },
  {
    originalFood: 'Instant Sweetened Oatmeal',
    originalGi: 79,
    recommendedSwap: 'Steel-Cut Oats + Chia & Walnuts',
    recommendedGi: 42,
    glycemicBenefit: 'Flattens glucose curve over 2.5 hours',
    fiberIncreaseGrams: 6.0
  }
];

function getPresetIconMeta(preset) {
  const id = preset?.id || '';
  if (id === 'sweet_soda') return { Icon: CupSoda, tone: 'bg-rose-50 text-rose-600 ring-rose-200/80' };
  if (id === 'white_bread_jam') return { Icon: Sandwich, tone: 'bg-amber-50 text-amber-600 ring-amber-200/80' };
  if (id === 'grilled_chicken_salad') return { Icon: Salad, tone: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80' };
  if (id === 'dosa_sambar') return { Icon: Soup, tone: 'bg-orange-50 text-orange-600 ring-orange-200/80' };
  if (preset?.mealType === 'breakfast' || preset?.category === 'breakfast') {
    return { Icon: Coffee, tone: 'bg-sky-50 text-sky-600 ring-sky-200/80' };
  }
  return { Icon: Utensils, tone: 'bg-indigo-50 text-indigo-600 ring-indigo-200/80' };
}

function spikeValueToAngle(spike) {
  const clamped = Math.min(150, Math.max(0, spike));
  return 180 - (clamped / 150) * 180;
}

function polarToXY(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy - r * Math.sin(rad)
  };
}

function describeSpikeArc(cx, cy, r, startVal, endVal) {
  const start = polarToXY(cx, cy, r, spikeValueToAngle(startVal));
  const end = polarToXY(cx, cy, r, spikeValueToAngle(endVal));
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

// Local deterministic physiological excursion calculator (0ms latency client-side preview)
function calculateLocalExcursion(carbs, protein, fat, fiber, gi, currentGlucose = 110) {
  const c = Math.max(0, Number(carbs) || 0);
  const p = Math.max(0, Number(protein) || 0);
  const f = Math.max(0, Number(fat) || 0);
  const fib = Math.max(0, Number(fiber) || 0);
  const gIndex = Math.max(10, Math.min(100, Number(gi) || 55));
  const baseG = Math.max(40, Math.min(400, Number(currentGlucose) || 110));

  const netCarbs = Math.max(0, c - fib);
  const giFactor = 0.5 + (gIndex / 100) * 1.3;
  const buffering = Math.min(22.0, f * 0.28 + p * 0.16);
  const fiberBlunting = fib * 0.75;
  const rawSpike = netCarbs <= 0.5 ? 0 : netCarbs * giFactor - fiberBlunting - buffering * 0.35;
  const estimatedSpike = Math.max(0, Math.min(150, Math.round(rawSpike * 10) / 10));

  const basePeakTime = gIndex < 55 ? 65 : gIndex < 70 ? 50 : 35;
  const timeDelay = Math.min(20, f * 0.4 + p * 0.2);
  const timeToPeak = Math.round(Math.max(30, Math.min(80, basePeakTime + timeDelay)));

  const projectedPeak = Math.min(400, Math.round((baseG + estimatedSpike) * 10) / 10);

  const trajectory = [];
  for (let min = 0; min <= 120; min += 10) {
    let rise;
    if (min <= timeToPeak) {
      rise = estimatedSpike * Math.sin((Math.PI / 2) * (min / Math.max(1, timeToPeak)));
    } else {
      rise = estimatedSpike * Math.exp(-(min - timeToPeak) / 45.0);
    }
    trajectory.push({
      minute: min,
      projectedGlucose: Math.max(40, Math.min(400, Math.round((baseG + rise) * 10) / 10)),
      delta: Math.round(rise * 10) / 10
    });
  }

  const giCategory = gIndex < 55 ? 'low' : gIndex < 70 ? 'medium' : 'high';
  const riskLevel = estimatedSpike <= 30 ? 'safe' : estimatedSpike <= 65 ? 'moderate' : 'high_spike';

  return {
    netCarbs: Math.round(netCarbs * 10) / 10,
    estimatedSpikeMgDl: estimatedSpike,
    timeToPeakMinutes: timeToPeak,
    currentGlucose: baseG,
    projectedPeakGlucose: projectedPeak,
    giCategory,
    riskLevel,
    trajectory
  };
}

export default function DietPlannerPage() {
  // Meal Form State
  const [mealName, setMealName] = useState('Steel-Cut Oatmeal with Almonds');
  const [mealType, setMealType] = useState('breakfast');
  const [carbs, setCarbs] = useState(32);
  const [protein, setProtein] = useState(8);
  const [fat, setFat] = useState(7);
  const [fiber, setFiber] = useState(6);
  const [glycemicIndex, setGlycemicIndex] = useState(42);
  const [calories, setCalories] = useState(220);
  const [injectSimulation, setInjectSimulation] = useState(true);

  // Data Collections
  const [loggedMeals, setLoggedMeals] = useState([]);
  const [foodPresets, setFoodPresets] = useState(DEFAULT_PRESETS);
  const [swaps, setSwaps] = useState(DEFAULT_SWAPS);
  const [guidelines, setGuidelines] = useState([
    'Prioritize non-starchy vegetables on half your plate.',
    'Pair complex carbs with protein & healthy fats to slow absorption.',
    'Choose whole grains, legumes, or cauliflower over refined starch.',
    'Hydrate consistently with water instead of sweetened drinks.'
  ]);

  // Active Patient Context Sync
  const [activePersonaId, setActivePersonaId] = useState(DEFAULT_ACTIVE_PATIENT_ID);
  const [patientGlucose, setPatientGlucose] = useState(110);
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
          setPatientGlucose(Number(sData.data.latestReading.glucose));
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

  // UI Feedback & States
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [selectedPresetId, setSelectedPresetId] = useState('oatmeal_almonds');

  // Real-Time Local AI Excursion Prediction
  const localPrediction = useMemo(() => {
    return calculateLocalExcursion(carbs, protein, fat, fiber, glycemicIndex, patientGlucose || activePatient.baseline || 110);
  }, [carbs, protein, fat, fiber, glycemicIndex, patientGlucose, activePatient.baseline]);

  const fetchData = useCallback(async () => {
    try {
      const mealsRes = await fetch(`${API_BASE}/api/v1/diet/meals?userId=${encodeURIComponent(activePatient.userId)}`);
      if (mealsRes.ok) {
        const mealsJson = await mealsRes.json();
        if (mealsJson.data && Array.isArray(mealsJson.data)) {
          setLoggedMeals(mealsJson.data);
        }
      }
    } catch {
      // Retain existing state if offline
    }

    try {
      const foodsRes = await fetch(`${API_BASE}/api/v1/diet/foods`);
      if (foodsRes.ok) {
        const foodsJson = await foodsRes.json();
        if (foodsJson.data && Array.isArray(foodsJson.data) && foodsJson.data.length > 0) {
          setFoodPresets(foodsJson.data);
        }
      }
    } catch {
      // Retain defaults
    }

    try {
      const swapsRes = await fetch(`${API_BASE}/api/v1/diet/recommendations`);
      if (swapsRes.ok) {
        const swapsJson = await swapsRes.json();
        if (swapsJson.data) {
          if (Array.isArray(swapsJson.data.swaps) && swapsJson.data.swaps.length > 0) {
            setSwaps(swapsJson.data.swaps);
          }
          const guideList = swapsJson.data.guidelines || swapsJson.data.generalGuidelines;
          if (Array.isArray(guideList) && guideList.length > 0) {
            setGuidelines(guideList);
          }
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
    setSelectedPresetId(preset.id || null);
    setMealName(preset.name);
    setMealType(preset.mealType || preset.category || 'lunch');
    setCarbs(preset.carbs);
    setProtein(preset.protein || 0);
    setFat(preset.fat || 0);
    setFiber(preset.fiber || 0);
    setGlycemicIndex(preset.glycemicIndex || 50);
    setCalories(preset.calories || 0);
    setStatusMessage({
      type: 'info',
      text: `Loaded preset: ${preset.name}. Predicted spike updated.`
    });
  };

  const handleLogMeal = async (e) => {
    e.preventDefault();
    if (!mealName.trim()) {
      setStatusMessage({ type: 'error', text: 'Meal description is required.' });
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    const payload = {
      userId: activePatient.userId,
      name: mealName.trim(),
      mealType,
      carbs: Number(carbs),
      protein: Number(protein),
      fat: Number(fat),
      fiber: Number(fiber),
      glycemicIndex: Number(glycemicIndex),
      calories: Number(calories),
      injectSimulationEvent: injectSimulation
    };

    try {
      const response = await fetch(`${API_BASE}/api/v1/diet/meals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const savedMeal = result.data?.meal || {
          ...payload,
          _id: 'local_' + Date.now(),
          estimatedSpikeMgDl: localPrediction.estimatedSpikeMgDl,
          timeToPeakMinutes: localPrediction.timeToPeakMinutes,
          riskLevel: localPrediction.riskLevel,
          timestamp: new Date().toISOString()
        };

        setLoggedMeals((prev) => [savedMeal, ...prev]);
        setStatusMessage({
          type: 'success',
          text: `Meal "${mealName}" successfully logged. Predicted spike: +${localPrediction.estimatedSpikeMgDl} mg/dL in ~${localPrediction.timeToPeakMinutes} min.`
        });
      } else {
        const localMeal = {
          ...payload,
          _id: 'local_' + Date.now(),
          estimatedSpikeMgDl: localPrediction.estimatedSpikeMgDl,
          timeToPeakMinutes: localPrediction.timeToPeakMinutes,
          riskLevel: localPrediction.riskLevel,
          timestamp: new Date().toISOString()
        };
        setLoggedMeals((prev) => [localMeal, ...prev]);
        setStatusMessage({
          type: 'success',
          text: `Meal "${mealName}" logged locally. Predicted spike: +${localPrediction.estimatedSpikeMgDl} mg/dL.`
        });
      }
    } catch {
      const fallbackMeal = {
        ...payload,
        _id: 'local_' + Date.now(),
        estimatedSpikeMgDl: localPrediction.estimatedSpikeMgDl,
        timeToPeakMinutes: localPrediction.timeToPeakMinutes,
        riskLevel: localPrediction.riskLevel,
        timestamp: new Date().toISOString()
      };
      setLoggedMeals((prev) => [fallbackMeal, ...prev]);
      setStatusMessage({
        type: 'success',
        text: `Meal "${mealName}" logged in local session. Predicted excursion: +${localPrediction.estimatedSpikeMgDl} mg/dL.`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskBadge = (risk) => {
    switch (risk) {
      case 'safe':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
          hex: '#059669',
          label: 'Low / Safe Impact'
        };
      case 'moderate':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          dot: 'bg-amber-500',
          hex: '#d97706',
          label: 'Moderate Spike'
        };
      case 'high_spike':
      default:
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-200',
          dot: 'bg-rose-500',
          hex: '#e11d48',
          label: 'High Glycemic Spike'
        };
    }
  };

  const currentRisk = getRiskBadge(localPrediction.riskLevel);

  // Macro computations (including Fiber segment in donut)
  const cVal = Number(carbs) || 0;
  const pVal = Number(protein) || 0;
  const fVal = Number(fat) || 0;
  const fibVal = Number(fiber) || 0;
  const totalMacros = cVal + pVal + fVal;
  const donutTotal = cVal + pVal + fVal + fibVal;

  const carbPercent = totalMacros > 0 ? Math.round((cVal / totalMacros) * 100) : 0;
  const proteinPercent = totalMacros > 0 ? Math.round((pVal / totalMacros) * 100) : 0;
  const fatPercent = totalMacros > 0 ? Math.round((fVal / totalMacros) * 100) : 0;

  const donutR = 36;
  const donutC = 2 * Math.PI * donutR;
  const cLen = donutTotal > 0 ? (cVal / donutTotal) * donutC : 0;
  const pLen = donutTotal > 0 ? (pVal / donutTotal) * donutC : 0;
  const fLen = donutTotal > 0 ? (fVal / donutTotal) * donutC : 0;
  const fibLen = donutTotal > 0 ? (fibVal / donutTotal) * donutC : 0;

  // Spike dial SVG needle coordinates
  const gaugeCx = 100;
  const gaugeCy = 92;
  const gaugeR = 72;
  const spikeAngle = spikeValueToAngle(localPrediction.estimatedSpikeMgDl);
  const spikeDot = polarToXY(gaugeCx, gaugeCy, gaugeR, spikeAngle);
  const spikeNeedleTip = polarToXY(gaugeCx, gaugeCy, gaugeR - 12, spikeAngle);
  const spikeNeedleBase = polarToXY(gaugeCx, gaugeCy, 28, spikeAngle);

  // Peak trajectory pin
  const peakX = (localPrediction.timeToPeakMinutes / 120) * 120;
  const peakY = 52 - (localPrediction.estimatedSpikeMgDl / 150) * 44;

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Compact 1-Row Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <Utensils className="w-3 h-3" aria-hidden="true" />
                Module M5
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                AI Glycemic Forecaster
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
              AI Diet Planner &amp; Nutritional Telemetry
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Visual meal excursion dial, macro split donut &amp; low-GI swap studio.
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
              href="/simulation"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs transition-colors"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              Simulation Lab
            </Link>
          </div>
        </div>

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

        {/* Section 1: Visual Meal Preset Bento Grid */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              1-Click Reference Meal Presets
            </h2>
            <span className="text-[11px] font-mono font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {foodPresets.length} presets
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {foodPresets.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              const { Icon, tone } = getPresetIconMeta(preset);
              const giBadgeColor =
                preset.glycemicIndex < 55
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : preset.glycemicIndex < 70
                  ? 'bg-amber-100 text-amber-800 border-amber-200'
                  : 'bg-rose-100 text-rose-800 border-rose-200';

              const pTotal = (preset.carbs || 0) + (preset.protein || 0) + (preset.fat || 0) || 1;
              const pC = Math.round(((preset.carbs || 0) / pTotal) * 100);
              const pP = Math.round(((preset.protein || 0) / pTotal) * 100);
              const pF = Math.max(0, 100 - pC - pP);

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 hover:shadow-md ${
                    isSelected
                      ? 'border-emerald-600 bg-gradient-to-br from-emerald-50/60 to-white ring-2 ring-emerald-500/20 shadow-sm'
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
                          {preset.mealType || preset.category} &bull; {preset.calories || 200} kcal
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase shrink-0 border ${giBadgeColor}`}
                    >
                      GI {preset.glycemicIndex}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                      <span className="font-bold text-amber-700">{preset.carbs}g C</span>
                      <span className="text-indigo-700">{preset.protein}g P</span>
                      <span className="text-rose-700">{preset.fat}g F</span>
                      <span className="text-emerald-700">{preset.fiber}g Fib</span>
                    </div>
                    {/* Mini 3-color macro proportion bar */}
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                      <div style={{ width: `${pC}%` }} className="bg-amber-500 h-full" />
                      <div style={{ width: `${pP}%` }} className="bg-indigo-500 h-full" />
                      <div style={{ width: `${pF}%` }} className="bg-rose-400 h-full" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Interactive Custom Meal Form + Visual Prediction Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Custom Meal Entry Form (6 cols) */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                Custom Macronutrient Logger
              </h2>
              <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Live Kinetic Feed
              </span>
            </div>

            <form onSubmit={handleLogMeal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="diet-meal-name" className="block text-xs font-semibold text-slate-700">
                    Meal Description / Name <span className="text-rose-500" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="diet-meal-name"
                    name="mealName"
                    type="text"
                    required
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                    placeholder="e.g. Quinoa Salad with Roasted Chickpeas"
                    className="w-full min-h-[42px] px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="diet-meal-type" className="block text-xs font-semibold text-slate-700">
                    Meal Category
                  </label>
                  <select
                    id="diet-meal-type"
                    name="mealType"
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900 bg-white"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>
              </div>

              {/* Carbs & Fiber */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="diet-carbs" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <Wheat className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                      Total Carbs
                    </label>
                    <span className="text-xs font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded font-mono">
                      {carbs} g
                    </span>
                  </div>
                  <input
                    id="diet-carbs"
                    name="carbs"
                    type="range"
                    min="0"
                    max="150"
                    step="1"
                    value={carbs}
                    onChange={(e) => setCarbs(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="diet-fiber" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      Dietary Fiber
                    </label>
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded font-mono">
                      {fiber} g
                    </span>
                  </div>
                  <input
                    id="diet-fiber"
                    name="fiber"
                    type="range"
                    min="0"
                    max="30"
                    step="1"
                    value={fiber}
                    onChange={(e) => setFiber(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                </div>
              </div>

              {/* Protein & Fat */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="diet-protein" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <Beef className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                      Protein
                    </label>
                    <span className="text-xs font-bold text-indigo-800 bg-indigo-100/80 px-2 py-0.5 rounded font-mono">
                      {protein} g
                    </span>
                  </div>
                  <input
                    id="diet-protein"
                    name="protein"
                    type="range"
                    min="0"
                    max="80"
                    step="1"
                    value={protein}
                    onChange={(e) => setProtein(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="diet-fat" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <Droplet className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                      Healthy Fat
                    </label>
                    <span className="text-xs font-bold text-rose-800 bg-rose-100/80 px-2 py-0.5 rounded font-mono">
                      {fat} g
                    </span>
                  </div>
                  <input
                    id="diet-fat"
                    name="fat"
                    type="range"
                    min="0"
                    max="60"
                    step="1"
                    value={fat}
                    onChange={(e) => setFat(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-500"
                  />
                </div>
              </div>

              {/* GI & Calories */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="diet-gi" className="text-xs font-semibold text-slate-700">
                      Glycemic Index (10–100)
                    </label>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        glycemicIndex < 55
                          ? 'bg-emerald-100 text-emerald-800'
                          : glycemicIndex < 70
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      GI {glycemicIndex} ({localPrediction.giCategory})
                    </span>
                  </div>
                  <input
                    id="diet-gi"
                    name="glycemicIndex"
                    type="range"
                    min="10"
                    max="100"
                    step="1"
                    value={glycemicIndex}
                    onChange={(e) => setGlycemicIndex(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="diet-calories" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
                    Estimated Calories
                  </label>
                  <input
                    id="diet-calories"
                    name="calories"
                    type="number"
                    min="0"
                    max="2000"
                    value={calories}
                    onChange={(e) => setCalories(Math.max(0, Number(e.target.value)))}
                    className="w-full min-h-[40px] px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between flex-wrap gap-3">
                <label htmlFor="diet-bridge-toggle" className="inline-flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
                  <input
                    id="diet-bridge-toggle"
                    name="injectSimulation"
                    type="checkbox"
                    checked={injectSimulation}
                    onChange={(e) => setInjectSimulation(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                  />
                  <span>
                    Trigger <code className="bg-slate-100 px-1 py-0.5 rounded text-[11px] text-slate-800">meal_spike</code> on Virtual CGM
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      Logging...
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Log Meal &amp; Calculate Excursion
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Visual Prediction Studio (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  Visual Prediction Studio
                </h2>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${currentRisk.bg}`}>
                  <span className={`w-2 h-2 rounded-full ${currentRisk.dot}`} aria-hidden="true" />
                  {currentRisk.label}
                </span>
              </div>

              {/* Dual Visual Gauges: Spike Dial + Macro Composition Donut */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. SVG Spike Dial Gauge */}
                <div
                  data-testid="diet-spike-gauge"
                  className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/70 p-3.5 flex flex-col items-center justify-between text-center"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Estimated Peak Delta
                  </span>

                  <svg
                    viewBox="0 0 200 108"
                    className="w-full max-w-[190px] mt-1 overflow-visible"
                    role="img"
                    aria-label={`Glycemic spike dial showing +${localPrediction.estimatedSpikeMgDl} mg/dL, peaking at ${localPrediction.timeToPeakMinutes} minutes`}
                  >
                    <path d={describeSpikeArc(gaugeCx, gaugeCy, gaugeR, 0, 150)} fill="none" stroke="#f1f5f9" strokeWidth="12" strokeLinecap="round" />
                    <path d={describeSpikeArc(gaugeCx, gaugeCy, gaugeR, 0, 30)} fill="none" stroke="#10b981" strokeWidth="10" />
                    <path d={describeSpikeArc(gaugeCx, gaugeCy, gaugeR, 30, 65)} fill="none" stroke="#f59e0b" strokeWidth="10" />
                    <path d={describeSpikeArc(gaugeCx, gaugeCy, gaugeR, 65, 150)} fill="none" stroke="#f43f5e" strokeWidth="10" />
                    <line x1={spikeNeedleBase.x} y1={spikeNeedleBase.y} x2={spikeNeedleTip.x} y2={spikeNeedleTip.y} stroke={currentRisk.hex} strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx={spikeDot.x} cy={spikeDot.y} r="7" fill={currentRisk.hex} opacity="0.2" />
                    <circle cx={spikeDot.x} cy={spikeDot.y} r="4.5" fill={currentRisk.hex} stroke="#ffffff" strokeWidth="1.5" />
                  </svg>

                  <div className="-mt-8">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-3xl font-black font-mono text-slate-900">
                        +{localPrediction.estimatedSpikeMgDl}
                      </span>
                      <span className="text-xs font-bold text-slate-500">mg/dL</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono font-semibold">
                        <Clock className="w-3 h-3 text-slate-500" aria-hidden="true" />
                        ~{localPrediction.timeToPeakMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-semibold">
                        {localPrediction.currentGlucose} &rarr; {localPrediction.projectedPeakGlucose}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. SVG Macro Composition Donut Ring */}
                <div
                  data-testid="diet-macro-donut"
                  className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/70 p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <PieChart className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                      Macro Composition
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      Net {localPrediction.netCarbs}g C
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="relative w-20 h-20 shrink-0">
                      <svg
                        viewBox="0 0 100 100"
                        className="w-full h-full -rotate-90"
                        role="img"
                        aria-label={`Macro composition donut: ${carbPercent}% carbs, ${proteinPercent}% protein, ${fatPercent}% fat`}
                      >
                        <circle cx="50" cy="50" r={donutR} fill="none" stroke="#f1f5f9" strokeWidth="11" />
                        {donutTotal > 0 && (
                          <>
                            {cLen > 0 && (
                              <circle cx="50" cy="50" r={donutR} fill="none" stroke="#f59e0b" strokeWidth="11" strokeDasharray={`${cLen} ${donutC}`} strokeDashoffset={0} />
                            )}
                            {pLen > 0 && (
                              <circle cx="50" cy="50" r={donutR} fill="none" stroke="#6366f1" strokeWidth="11" strokeDasharray={`${pLen} ${donutC}`} strokeDashoffset={-cLen} />
                            )}
                            {fLen > 0 && (
                              <circle cx="50" cy="50" r={donutR} fill="none" stroke="#f43f5e" strokeWidth="11" strokeDasharray={`${fLen} ${donutC}`} strokeDashoffset={-(cLen + pLen)} />
                            )}
                            {fibLen > 0 && (
                              <circle cx="50" cy="50" r={donutR} fill="none" stroke="#10b981" strokeWidth="11" strokeDasharray={`${fibLen} ${donutC}`} strokeDashoffset={-(cLen + pLen + fLen)} />
                            )}
                          </>
                        )}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xs font-black font-mono text-slate-900 leading-none">{calories}</span>
                        <span className="text-[9px] text-slate-500 font-semibold">kcal</span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-1 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-700">
                          <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
                          Carbs
                        </span>
                        <span className="font-mono font-bold text-slate-900">{carbs}g ({carbPercent}%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-700">
                          <span className="w-2 h-2 rounded-full bg-indigo-500" aria-hidden="true" />
                          Protein
                        </span>
                        <span className="font-mono font-bold text-slate-900">{protein}g ({proteinPercent}%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-700">
                          <span className="w-2 h-2 rounded-full bg-rose-500" aria-hidden="true" />
                          Fat
                        </span>
                        <span className="font-mono font-bold text-slate-900">{fat}g ({fatPercent}%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-700">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                          Fiber
                        </span>
                        <span className="font-mono font-bold text-emerald-700">{fiber}g</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2-Hour Excursion Projection Area Chart */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                  <span className="font-bold text-slate-800">2-Hour Excursion Projection</span>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Safe Ceiling +30 mg/dL
                  </span>
                </div>

                <div className="w-full h-24 relative flex items-end">
                  <svg
                    className="w-full h-full overflow-visible"
                    viewBox="0 0 120 60"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label={`2-hour glucose excursion projection peaking at +${localPrediction.estimatedSpikeMgDl} mg/dL at ${localPrediction.timeToPeakMinutes} minutes`}
                  >
                    <defs>
                      <linearGradient id="curveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={currentRisk.hex} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={currentRisk.hex} stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Green target band (+0 to +30 mg/dL) */}
                    <rect x="0" y="43.2" width="120" height="8.8" fill="#10b981" fillOpacity="0.1" />
                    <line x1="0" y1="52" x2="120" y2="52" stroke="#cbd5e1" strokeDasharray="3 3" strokeWidth="1" />

                    {localPrediction.trajectory.length > 0 && (
                      <>
                        <path
                          d={`M 0 52 ${localPrediction.trajectory
                            .map((p) => {
                              const x = (p.minute / 120) * 120;
                              const y = 52 - (p.delta / 150) * 44;
                              return `L ${x.toFixed(1)} ${y.toFixed(1)}`;
                            })
                            .join(' ')} L 120 52 Z`}
                          fill="url(#curveGradient)"
                        />
                        <path
                          d={`M 0 52 ${localPrediction.trajectory
                            .map((p) => {
                              const x = (p.minute / 120) * 120;
                              const y = 52 - (p.delta / 150) * 44;
                              return `L ${x.toFixed(1)} ${y.toFixed(1)}`;
                            })
                            .join(' ')}`}
                          fill="none"
                          stroke={currentRisk.hex}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <circle cx={peakX} cy={peakY} r="3" fill={currentRisk.hex} stroke="#ffffff" strokeWidth="1" />
                      </>
                    )}
                  </svg>
                </div>

                <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-mono">
                  <span>0m (Eat)</span>
                  <span className="font-bold text-slate-600">{localPrediction.timeToPeakMinutes}m (Peak)</span>
                  <span>60m</span>
                  <span>120m</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Visual Before -> After Swaps & Plate Guidelines */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Apple className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              Intelligent Low-GI Food Substitutions
            </h2>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Before &rarr; After Diff
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {swaps.map((item, idx) => (
              <article
                key={idx}
                className="p-4 rounded-xl border border-slate-200 bg-gradient-to-r from-rose-50/30 via-white to-emerald-50/40 flex flex-col justify-between gap-3 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 text-xs">
                    <span className="line-through text-rose-800 font-medium">{item.originalFood}</span>
                    <span className="text-[10px] bg-rose-200/80 text-rose-900 px-1.5 py-0.5 rounded font-mono font-bold">
                      GI {item.originalGi}
                    </span>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />

                  <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-emerald-900">
                    <span>{item.recommendedSwap}</span>
                    <span className="text-[10px] bg-emerald-200/80 text-emerald-900 px-1.5 py-0.5 rounded font-mono font-bold">
                      GI {item.recommendedGi}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {item.glycemicBenefit}
                  </span>
                  {item.fiberIncreaseGrams > 0 && (
                    <span className="font-mono font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      +{item.fiberIncreaseGrams}g fiber
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Visual 2x2 Diabetic Healthy Plate Checklist */}
          <div className="pt-2">
            <h3 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5 mb-2.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              Diabetic Healthy Plate Guidelines
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs text-emerald-950">
              {guidelines.map((rule, rIdx) => (
                <li
                  key={rIdx}
                  className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-snug">{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 4: Logged Meal History */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              Patient Meal History &amp; Impact Log
            </h2>
            <span className="text-[11px] font-mono font-semibold text-slate-500">
              {loggedMeals.length} recorded meals
            </span>
          </div>

          {loggedMeals.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
              <Utensils className="w-7 h-7 text-slate-300 mx-auto mb-2" aria-hidden="true" />
              <p className="text-xs font-semibold text-slate-700">No Meals Logged Yet</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pick a preset or enter custom macros above to log a simulated meal.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                    <th scope="col" className="py-2.5 px-3">Meal Name</th>
                    <th scope="col" className="py-2.5 px-3">Type</th>
                    <th scope="col" className="py-2.5 px-3">Carbs / Fiber</th>
                    <th scope="col" className="py-2.5 px-3">Protein / Fat</th>
                    <th scope="col" className="py-2.5 px-3">GI Score</th>
                    <th scope="col" className="py-2.5 px-3">Predicted Spike</th>
                    <th scope="col" className="py-2.5 px-3">Risk Level</th>
                    <th scope="col" className="py-2.5 px-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loggedMeals.map((meal, index) => {
                    const badge = getRiskBadge(meal.riskLevel || 'safe');
                    const formattedTime = meal.timestamp
                      ? new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : 'Just now';

                    return (
                      <tr key={meal._id || index} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-900">{meal.name}</td>
                        <td className="py-3 px-3 uppercase text-[10px] font-bold text-slate-500">{meal.mealType}</td>
                        <td className="py-3 px-3 font-mono text-slate-700">
                          {meal.carbs}g <span className="text-slate-400 text-[10px]">({meal.fiber || 0}g fib)</span>
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-700">
                          {meal.protein || 0}g P / {meal.fat || 0}g F
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              (meal.glycemicIndex || 50) < 55
                                ? 'bg-emerald-100 text-emerald-800'
                                : (meal.glycemicIndex || 50) < 70
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            GI {meal.glycemicIndex || 50}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-bold font-mono text-slate-900">
                          +{meal.estimatedSpikeMgDl || 0} mg/dL
                          <span className="block text-[10px] font-normal text-slate-400">
                            in ~{meal.timeToPeakMinutes || 45}m
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
                            {badge.label}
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

        {/* Bottom Collapsible Simulation Boundary Notice (ADR-007 / ADR-009) */}
        <details className="group bg-amber-50/80 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900 shadow-2xs">
          <summary className="flex items-center justify-between gap-2 cursor-pointer select-none list-none">
            <span className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <strong className="font-bold text-amber-950">
                Non-Clinical Medical Simulation Boundary (ADR-007 / ADR-009)
              </strong>
              <span>
                &mdash; Software educational simulation prototype; never calculate, prescribe, or titrate insulin doses.
              </span>
            </span>
            <ChevronDown className="w-4 h-4 text-amber-700 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="mt-2 pt-2 border-t border-amber-200/80 leading-relaxed text-[11px] text-amber-900">
            This AI Diet Planner models post-prandial glycemic responses using deterministic physiological kinetic equations (`source: &quot;simulation&quot;`). It does <strong>NOT</strong> calculate insulin-to-carbohydrate ratios (ICR) or pharmaceutical regimens. Always consult an endocrinologist or certified diabetes care and education specialist (CDCES) for clinical decisions.
          </p>
        </details>
      </div>
    </div>
  );
}
