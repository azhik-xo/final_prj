'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import io from 'socket.io-client';
import { 
  Wifi, 
  WifiOff, 
  AlertTriangle, 
  Radio,
  SlidersHorizontal,
  HeartHandshake,
  ChevronDown,
  X
} from 'lucide-react';
import MetricCards from '../components/MetricCards';
import GlucoseArcGauge from '../components/GlucoseArcGauge';
import TirDonutCard from '../components/TirDonutCard';
import GlucoseChart from '../components/GlucoseChart';
import AIPredictionCard from '../components/AIPredictionCard';
import SeniorGlucoseView from '../components/SeniorGlucoseView';
import EmergencyAlertModal from '../components/EmergencyAlertModal';
import {
  ACTIVE_PATIENT_STORAGE_KEY,
  PATIENT_CHANGED_EVENT,
  DEFAULT_ACTIVE_PATIENT_ID,
  FALLBACK_PATIENTS,
  getPatientMeta,
  getSavedActivePatientId,
  persistActivePatient,
  payloadMatchesPatient
} from '../lib/patientContext';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

export default function PatientDashboard() {
  const [personas, setPersonas] = useState(FALLBACK_PATIENTS);
  const [selectedPersonaId, setSelectedPersonaId] = useState(DEFAULT_ACTIVE_PATIENT_ID);
  const [status, setStatus] = useState({ isRunning: false, isPaused: false });
  const [readings, setReadings] = useState([]);
  const [latestReading, setLatestReading] = useState(null);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState(null);
  const [viewMode, setViewMode] = useState('clinical'); // 'clinical' | 'senior'
  const [activeEmergencyAlert, setActiveEmergencyAlert] = useState(null);
  const [horizonHours, setHorizonHours] = useState(1);
  const [isLoadingHorizon, setIsLoadingHorizon] = useState(false);
  const [connectionInterrupted, setConnectionInterrupted] = useState(false);

  const socketRef = useRef(null);
  const hasReceivedTelemetryRef = useRef(false);
  const wasInterruptedRef = useRef(false);
  const horizonRef = useRef(1);
  const personaRef = useRef(DEFAULT_ACTIVE_PATIENT_ID);
  const personasRef = useRef(FALLBACK_PATIENTS);

  // Restore saved view mode preference from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('glucoguard_view_mode');
      if (savedMode === 'senior' || savedMode === 'clinical') {
        setViewMode(savedMode);
      }
    }
  }, []);

  const handleToggleView = (mode) => {
    setViewMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('glucoguard_view_mode', mode);
    }
  };

  // Show transient notification
  const showFeedback = useCallback((msg, type = 'info') => {
    setFeedbackMessage({ text: msg, type });
    setTimeout(() => {
      setFeedbackMessage(null);
    }, 4000);
  }, []);

  // Fetch multi-horizon CGM history with deterministic backfill (TASK-M3-HORIZON)
  const fetchHorizonHistory = useCallback(async (hours, personaId) => {
    setIsLoadingHorizon(true);
    try {
      const targetPersona = personaId || personaRef.current || DEFAULT_ACTIVE_PATIENT_ID;
      const hRes = await fetch(
        `${API_BASE}/api/v1/cgm/history?hours=${hours}&backfill=true&personaId=${encodeURIComponent(targetPersona)}`
      );
      if (hRes.ok) {
        const hData = await hRes.json();
        if (personaRef.current !== targetPersona) return;
        if (hData.data && Array.isArray(hData.data) && hData.data.length > 0) {
          setReadings(hData.data);
          setLatestReading((prev) => prev || hData.data[hData.data.length - 1]);
          hasReceivedTelemetryRef.current = true;
        }
      }
    } catch {
      // Non-fatal fallback
    } finally {
      setIsLoadingHorizon(false);
    }
  }, []);

  // Load isolated telemetry, AI forecast, and active alert for a single active patient
  const loadPatientTelemetry = useCallback(async (targetPersonaId, hours = 1) => {
    const activeMeta = getPatientMeta(targetPersonaId, personasRef.current);
    try {
      const [hRes, predRes, alertRes] = await Promise.all([
        fetch(
          `${API_BASE}/api/v1/cgm/history?hours=${hours}&backfill=true&personaId=${encodeURIComponent(targetPersonaId)}`
        ),
        fetch(
          `${API_BASE}/api/v1/cgm/prediction?personaId=${encodeURIComponent(targetPersonaId)}`
        ),
        fetch(
          `${API_BASE}/api/v1/alerts/active?userId=${encodeURIComponent(activeMeta.userId)}`
        )
      ]);

      if (personaRef.current !== targetPersonaId) return;

      if (hRes.ok) {
        const hData = await hRes.json();
        if (personaRef.current !== targetPersonaId) return;
        if (hData.data && Array.isArray(hData.data) && hData.data.length > 0) {
          setReadings(hData.data);
          setLatestReading(hData.data[hData.data.length - 1]);
          hasReceivedTelemetryRef.current = true;
        }
      }

      if (predRes.ok) {
        const predData = await predRes.json();
        if (personaRef.current !== targetPersonaId) return;
        if (predData.data) {
          setAiPrediction(predData.data);
        }
      }

      if (alertRes.ok) {
        const alertData = await alertRes.json();
        if (personaRef.current !== targetPersonaId) return;
        if (alertData.hasActiveAlert && alertData.data) {
          setActiveEmergencyAlert(alertData.data);
        } else {
          setActiveEmergencyAlert(null);
        }
      }
    } catch (err) {
      console.warn('[Dashboard] Patient telemetry hydration deferred:', err.message);
    }
  }, []);

  // Atomic patient switch: purge stale readings/predictions/alerts and hydrate only target patient
  const switchToPatient = useCallback(
    (nextPersonaId, { persist = false, feedback = true } = {}) => {
      if (!nextPersonaId || nextPersonaId === personaRef.current) return;
      const nextMeta = getPatientMeta(nextPersonaId, personasRef.current);

      personaRef.current = nextPersonaId;
      setSelectedPersonaId(nextPersonaId);
      setReadings([]);
      setLatestReading(null);
      setAiPrediction(null);
      setActiveEmergencyAlert(null);
      hasReceivedTelemetryRef.current = false;

      if (persist) {
        persistActivePatient(nextPersonaId, nextMeta);
      }

      loadPatientTelemetry(nextPersonaId, horizonRef.current);

      if (feedback) {
        showFeedback(
          `Now monitoring ${nextMeta.patientName || nextMeta.name} (${nextPersonaId}).`,
          'info'
        );
      }
    },
    [loadPatientTelemetry, showFeedback]
  );

  const handleHorizonChange = useCallback(
    (hours) => {
      setHorizonHours(hours);
      horizonRef.current = hours;
      fetchHorizonHistory(hours, personaRef.current);
    },
    [fetchHorizonHistory]
  );

  // Fetch initial configuration & historical telemetry
  useEffect(() => {
    let isMounted = true;
    async function loadInitialData() {
      const savedId = getSavedActivePatientId();
      let resolvedPersonaId = savedId || DEFAULT_ACTIVE_PATIENT_ID;
      personaRef.current = resolvedPersonaId;
      setSelectedPersonaId(resolvedPersonaId);

      try {
        // 1. Fetch personas
        let loadedPersonas = FALLBACK_PATIENTS;
        const pRes = await fetch(`${API_BASE}/api/v1/simulator/personas`);
        if (pRes.ok) {
          const pData = await pRes.json();
          if (isMounted && pData.data && pData.data.length > 0) {
            loadedPersonas = pData.data;
            personasRef.current = pData.data;
            setPersonas(pData.data);
          }
        }

        // 2. Fetch current simulator status (authoritative active patient)
        const sRes = await fetch(`${API_BASE}/api/v1/simulator/status`);
        if (sRes.ok) {
          const sData = await sRes.json();
          if (isMounted && sData.data) {
            setStatus(sData.data);
            if (sData.data.personaId) {
              resolvedPersonaId = sData.data.personaId;
              setSelectedPersonaId(resolvedPersonaId);
              personaRef.current = resolvedPersonaId;
              try {
                localStorage.setItem(ACTIVE_PATIENT_STORAGE_KEY, resolvedPersonaId);
              } catch {
                // Ignore storage restriction
              }
            }
            const activeMeta = getPatientMeta(resolvedPersonaId, loadedPersonas);
            if (
              sData.data.latestReading &&
              payloadMatchesPatient(sData.data.latestReading, activeMeta)
            ) {
              setLatestReading(sData.data.latestReading);
              hasReceivedTelemetryRef.current = true;
            }
          }
        }

        // 3. Hydrate scoped history, prediction, and active emergency alert
        if (isMounted) {
          await loadPatientTelemetry(resolvedPersonaId, horizonRef.current);
        }
      } catch (err) {
        console.warn('[Dashboard] API Gateway connection deferred:', err.message);
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, [loadPatientTelemetry]);

  // Listen for cross-tab or intra-app active patient updates
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === ACTIVE_PATIENT_STORAGE_KEY && e.newValue) {
        switchToPatient(e.newValue, { persist: false, feedback: true });
      }
    };
    const handleCustomSwitch = (e) => {
      const nextId = e?.detail?.personaId;
      if (nextId) {
        switchToPatient(nextId, { persist: false, feedback: true });
      }
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(PATIENT_CHANGED_EVENT, handleCustomSwitch);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(PATIENT_CHANGED_EVENT, handleCustomSwitch);
    };
  }, [switchToPatient]);

  // Socket.IO lifecycle connection
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      if (wasInterruptedRef.current) {
        wasInterruptedRef.current = false;
        setConnectionInterrupted(false);
        fetchHorizonHistory(horizonRef.current, personaRef.current);
        showFeedback('Telemetry reconnected — missed gap backfilled automatically.', 'success');
      }
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
      if (hasReceivedTelemetryRef.current) {
        wasInterruptedRef.current = true;
        setConnectionInterrupted(true);
      }
    });

    // Ingest real-time readings pushed by simulator (strictly filtered to active patient)
    socket.on('cgm:reading', (reading) => {
      const activeMeta = getPatientMeta(personaRef.current, personasRef.current);
      if (!payloadMatchesPatient(reading, activeMeta)) {
        return;
      }
      hasReceivedTelemetryRef.current = true;
      setConnectionInterrupted(false);
      setLatestReading(reading);
      setReadings((prev) => {
        const cap = Math.max(50, horizonRef.current * 12);
        const updated = [...prev, reading];
        if (updated.length > cap) {
          return updated.slice(updated.length - cap);
        }
        return updated;
      });
    });

    // Ingest real-time AI predictions broadcast (strictly filtered to active patient)
    socket.on('cgm:prediction', (predictionData) => {
      const activeMeta = getPatientMeta(personaRef.current, personasRef.current);
      if (!payloadMatchesPatient(predictionData, activeMeta)) {
        return;
      }
      setAiPrediction(predictionData);
    });

    // Receive status updates (running, paused, stopped, active patient switched)
    socket.on('cgm:status', (newStatus) => {
      setStatus(newStatus);
      if (newStatus?.personaId && newStatus.personaId !== personaRef.current) {
        switchToPatient(newStatus.personaId, { persist: true, feedback: true });
      }
    });

    // Receive event notifications
    socket.on('cgm:event', (eventData) => {
      const activeMeta = getPatientMeta(personaRef.current, personasRef.current);
      if (eventData && !payloadMatchesPatient(eventData, activeMeta)) {
        return;
      }
      const eventName = (eventData.activeEvent || 'Normal').replace('_', ' ').toUpperCase();
      showFeedback(`Metabolic event updated: ${eventName}`, 'info');
    });

    // Ingest emergency breach alerts (Module M7, strictly filtered to active patient)
    socket.on('cgm:alert', (alertData) => {
      const activeMeta = getPatientMeta(personaRef.current, personasRef.current);
      if (!payloadMatchesPatient(alertData, activeMeta)) {
        return;
      }
      setActiveEmergencyAlert(alertData);
    });

    socket.on('cgm:alert_acknowledged', (ackData) => {
      if (ackData && (ackData.userId || ackData.personaId)) {
        const activeMeta = getPatientMeta(personaRef.current, personasRef.current);
        if (!payloadMatchesPatient(ackData, activeMeta)) {
          return;
        }
      }
      setActiveEmergencyAlert(null);
    });

    return () => {
      socket.disconnect();
    };
  }, [showFeedback, fetchHorizonHistory, switchToPatient]);

  const activePersona = getPatientMeta(status.personaId || selectedPersonaId, personas);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 w-full flex-1">
      {/* Slim 1-Row Patient Dashboard Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs px-5 py-4 mb-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              Patient Continuous Glucose Monitor
            </h1>
            <span
              data-testid="active-patient-pill"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
            >
              <Radio className="w-3 h-3 text-emerald-600 animate-pulse" aria-hidden="true" />
              <span>{activePersona.id} &bull; {activePersona.patientName || activePersona.name}</span>
            </span>
            {activePersona.condition && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold border border-indigo-200">
                {activePersona.condition}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle Switch (TASK-M3-SENIOR) */}
            <div className="inline-flex rounded-xl border border-slate-300 p-0.5 bg-slate-100 shadow-2xs">
              <button
                type="button"
                onClick={() => handleToggleView('clinical')}
                data-testid="toggle-clinical-view"
                aria-pressed={viewMode === 'clinical'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'clinical'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clinical View</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleView('senior')}
                data-testid="toggle-senior-view"
                aria-pressed={viewMode === 'senior'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'senior'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Senior Care View</span>
              </button>
            </div>

            {/* Real-time Socket Connection Badge */}
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border shadow-2xs ${
              socketConnected
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-rose-50 text-rose-800 border-rose-300'
            }`}>
              {socketConnected ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" aria-hidden="true" />
                  <span>Telemetry Live</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                  <span>Connecting...</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Connection-Gap Buffering & Auto-Resync Banner (TASK-M3-HORIZON) */}
        {connectionInterrupted && (
          <div
            role="status"
            aria-live="polite"
            data-testid="telemetry-gap-banner"
            className="mt-3 px-4 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-semibold flex items-center gap-2"
          >
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>
              Telemetry Connection Interrupted — Buffering gap; auto-resync on reconnect
            </span>
          </div>
        )}

        {/* Transient feedback notification */}
        {feedbackMessage && (
          <div className={`mt-3 px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-between border ${
            feedbackMessage.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : feedbackMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-blue-50 text-blue-800 border-blue-200'
          }`}>
            <span>{feedbackMessage.text}</span>
            <button type="button" onClick={() => setFeedbackMessage(null)} aria-label="Dismiss message" className="text-slate-400 hover:text-slate-600 ml-4 font-bold">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Conditionally Render Senior Care View or Visual-First Clinical View */}
      {viewMode === 'senior' ? (
        <SeniorGlucoseView
          reading={latestReading}
          prediction={aiPrediction}
          persona={activePersona}
        />
      ) : (
        <>
          {/* Row 1: Above-the-Fold 2-Column Visual Hero (Gauges Left + Live Chart Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch mb-5">
            <div className="lg:col-span-4 flex flex-col gap-4">
              <GlucoseArcGauge reading={latestReading} />
              <TirDonutCard readings={readings} reading={latestReading} />
            </div>

            <div className="lg:col-span-8 flex">
              <div className="w-full flex-1">
                <GlucoseChart
                  readings={readings}
                  predictions={aiPrediction?.predictions || []}
                  maxPoints={horizonHours >= 6 ? 288 : 60}
                  horizonHours={horizonHours}
                  onHorizonChange={handleHorizonChange}
                  isLoadingHorizon={isLoadingHorizon}
                />
              </div>
            </div>
          </div>

          {/* Row 2: Visual Connected 4-Node AI Trajectory Forecast Timeline */}
          <AIPredictionCard prediction={aiPrediction} />

          {/* Row 3: Compact Secondary Telemetry Strip */}
          <MetricCards
            reading={latestReading}
            readings={readings}
            persona={activePersona}
            isConnected={socketConnected}
          />
        </>
      )}

      {/* Row 4: Compact Collapsible Clinical Disclaimer Callout per ADR-007 */}
      <details className="group mt-4 bg-amber-50/80 rounded-xl border border-amber-200 px-4 py-3 text-amber-900 text-xs shadow-2xs">
        <summary className="flex items-center justify-between gap-2 cursor-pointer list-none select-none">
          <span className="font-bold text-amber-950 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span>Non-Clinical Simulation Prototype Notice</span>
            <span className="font-normal text-amber-800 hidden sm:inline">
              &mdash; Synthetic simulation telemetry for educational demonstration only.
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 shrink-0">
            <span>Read Details</span>
            <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
          </span>
        </summary>
        <p className="mt-2.5 pt-2.5 border-t border-amber-200/80 leading-relaxed">
          GlucoGuard is developed strictly as an educational and engineering simulation prototype. Readings displayed on this interface are synthetic simulation values generated for computational modeling and algorithmic demonstration. This software must not be used to direct medical care, administer insulin or pharmacological therapy, or replace licensed physician oversight.
        </p>
      </details>

      {/* Real-time Emergency Alert Modal (Module M7) */}
      {activeEmergencyAlert && (
        <EmergencyAlertModal
          alert={activeEmergencyAlert}
          onAcknowledge={() => setActiveEmergencyAlert(null)}
          onDismiss={() => setActiveEmergencyAlert(null)}
        />
      )}
    </div>
  );
}
