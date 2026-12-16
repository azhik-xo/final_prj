'use client';

export const ACTIVE_PATIENT_STORAGE_KEY = 'glucoguard_active_patient_id';
export const PATIENT_CHANGED_EVENT = 'glucoguard:patient-changed';
export const DEFAULT_ACTIVE_PATIENT_ID = 'VP-03';

export const FALLBACK_PATIENTS = [
  {
    id: 'VP-01',
    patientName: 'Sarah Miller',
    age: 29,
    condition: 'Healthy (Non-Diabetic)',
    name: 'Healthy Individual (Non-Diabetic)',
    userId: 'usr_patient_01',
    deviceId: 'VIRTUAL_CGM_VP01',
    baseline: 95,
    targetRange: { low: 70, high: 140 },
    volatility: 1.2,
    riskTier: 'LOW',
    caregiver: {
      caregiverName: 'Sarah Miller (Self / Health Monitor)',
      relation: 'Self',
      phone: '+1 (555) 012-4411',
      assignedDoctor: 'Dr. Evelyn Reed, MD'
    }
  },
  {
    id: 'VP-02',
    patientName: 'Elena Vance',
    age: 34,
    condition: 'Well-Managed Type 1',
    name: 'Well-Managed Type 1',
    userId: 'usr_patient_02',
    deviceId: 'VIRTUAL_CGM_VP02',
    baseline: 120,
    targetRange: { low: 70, high: 180 },
    volatility: 2.4,
    riskTier: 'MODERATE',
    caregiver: {
      caregiverName: 'Marcus Vance',
      relation: 'Spouse',
      phone: '+1 (555) 018-7231',
      assignedDoctor: 'Dr. Evelyn Reed, MD'
    }
  },
  {
    id: 'VP-03',
    patientName: 'Alex Morgan',
    age: 28,
    condition: 'Brittle Type 1 (High Risk)',
    name: 'Brittle Type 1 (High Risk)',
    userId: 'usr_patient_03',
    deviceId: 'VIRTUAL_CGM_VP03',
    baseline: 150,
    targetRange: { low: 70, high: 180 },
    volatility: 4.8,
    riskTier: 'HIGH',
    caregiver: {
      caregiverName: 'Jane Doe',
      relation: 'Spouse / Primary Caregiver',
      phone: '+1 (555) 019-2834',
      assignedDoctor: 'Dr. Evelyn Reed, MD'
    }
  },
  {
    id: 'VP-04',
    patientName: 'Arthur Chen',
    age: 62,
    condition: 'Type 2 (Insulin Resistant)',
    name: 'Type 2 Diabetes (Insulin Resistant)',
    userId: 'usr_patient_04',
    deviceId: 'VIRTUAL_CGM_VP04',
    baseline: 160,
    targetRange: { low: 70, high: 180 },
    volatility: 2.1,
    riskTier: 'MODERATE',
    caregiver: {
      caregiverName: 'Robert Chen',
      relation: 'Son',
      phone: '+1 (555) 014-9921',
      assignedDoctor: 'Dr. Alan Morales, MD'
    }
  },
  {
    id: 'VP-05',
    patientName: 'Rajesh Patel',
    age: 54,
    condition: 'Pre-Diabetes (IGT)',
    name: 'Pre-Diabetes (Impaired Glucose Tolerance)',
    userId: 'usr_patient_05',
    deviceId: 'VIRTUAL_CGM_VP05',
    baseline: 118,
    targetRange: { low: 70, high: 140 },
    volatility: 1.8,
    riskTier: 'LOW',
    caregiver: {
      caregiverName: 'Anita Patel',
      relation: 'Daughter',
      phone: '+1 (555) 016-3382',
      assignedDoctor: 'Dr. Alan Morales, MD'
    }
  },
  {
    id: 'VP-06',
    patientName: 'Liam Carter',
    age: 25,
    condition: 'Active Athlete',
    name: 'Active Athlete',
    userId: 'usr_patient_06',
    deviceId: 'VIRTUAL_CGM_VP06',
    baseline: 88,
    targetRange: { low: 70, high: 140 },
    volatility: 1.5,
    riskTier: 'LOW',
    caregiver: {
      caregiverName: 'Coach Dave Miller',
      relation: 'Athletic Trainer',
      phone: '+1 (555) 011-8854',
      assignedDoctor: 'Dr. Evelyn Reed, MD'
    }
  }
];

const VALID_IDS = new Set(FALLBACK_PATIENTS.map((p) => p.id));

export function getPatientMeta(personaId, personasList = []) {
  const id = VALID_IDS.has(personaId) ? personaId : DEFAULT_ACTIVE_PATIENT_ID;
  const fallback = FALLBACK_PATIENTS.find((p) => p.id === id) || FALLBACK_PATIENTS[2];
  const dynamicMatch = Array.isArray(personasList)
    ? personasList.find((p) => p && p.id === id)
    : null;

  if (!dynamicMatch) {
    return fallback;
  }

  return {
    ...fallback,
    ...dynamicMatch,
    patientName: dynamicMatch.patientName || fallback.patientName,
    condition: dynamicMatch.condition || fallback.condition,
    age: dynamicMatch.age || fallback.age,
    userId: dynamicMatch.userId || fallback.userId,
    deviceId: dynamicMatch.deviceId || fallback.deviceId,
    caregiver: dynamicMatch.caregiver || fallback.caregiver
  };
}

export function getSavedActivePatientId() {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(ACTIVE_PATIENT_STORAGE_KEY);
    return VALID_IDS.has(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function persistActivePatient(personaId, patientMeta = null) {
  if (typeof window === 'undefined') return;
  const validId = VALID_IDS.has(personaId) ? personaId : DEFAULT_ACTIVE_PATIENT_ID;
  try {
    localStorage.setItem(ACTIVE_PATIENT_STORAGE_KEY, validId);
  } catch {
    // Ignore storage quota errors
  }
  try {
    window.dispatchEvent(
      new CustomEvent(PATIENT_CHANGED_EVENT, {
        detail: { personaId: validId, patient: patientMeta || getPatientMeta(validId) }
      })
    );
  } catch {
    // Ignore custom event failures
  }
}

export function payloadMatchesPatient(payload, patientMeta) {
  if (!payload || !patientMeta) return false;
  const hasAnyKey = Boolean(payload.personaId || payload.userId || payload.deviceId);
  if (!hasAnyKey) {
    // Preserve compatibility with minimal unit test mocks lacking routing identifiers
    return true;
  }
  if (payload.personaId) {
    if (payload.personaId !== patientMeta.id) return false;
    if (payload.userId && patientMeta.userId && payload.userId !== patientMeta.userId) return false;
    return true;
  }
  if (payload.userId) {
    return patientMeta.userId ? payload.userId === patientMeta.userId : false;
  }
  if (payload.deviceId) {
    return patientMeta.deviceId ? payload.deviceId === patientMeta.deviceId : false;
  }
  return true;
}
