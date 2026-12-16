'use client';

/**
 * GlucoGuard Client Auth & RBAC Session Helper (TASK-M8-01)
 *
 * Manages Bearer JWT and simulation user metadata in localStorage, emits
 * cross-component synchronization events, and provides 1-click simulation
 * demo sign-in with deterministic offline fallback.
 */

export const TOKEN_KEY = 'glucoguard_auth_token';
export const USER_KEY = 'glucoguard_auth_user';
export const AUTH_CHANGE_EVENT = 'glucoguard:auth-changed';

const DEFAULT_API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const DEMO_ACCOUNTS = [
  {
    role: 'patient',
    title: 'Patient Simulation Account',
    name: 'Alex Morgan (Patient)',
    email: 'patient@glucoguard.sim',
    passwordHint: 'Patient@123',
    patientId: 'VP-03',
    permissions: 'Patient Dashboard, Diet & Workout Planners, Emergency Hub'
  },
  {
    role: 'caregiver',
    title: 'Caregiver Simulation Account',
    name: 'Abdul Ashik (Primary Caregiver)',
    email: 'caregiver@glucoguard.sim',
    passwordHint: 'Caregiver@123',
    patientId: 'VP-03',
    permissions: 'Multi-Patient Roster, Remote Alert Acknowledgment, Patient Tools'
  },
  {
    role: 'doctor',
    title: 'Physician Simulation Account',
    name: 'Dr. Evelyn Reed, MD',
    email: 'doctor@glucoguard.sim',
    passwordHint: 'Doctor@123',
    patientId: 'VP-03',
    permissions: 'Full Clinical Access: Doctor AGP Portal, Consultation Notes, Caregiver Roster'
  }
];

function isBrowser() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function emitAuthChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

export function getAuthToken() {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export function getAuthUser() {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthHeaders() {
  const token = getAuthToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export function setAuthSession(token, user) {
  if (!isBrowser()) return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    }
    if (user) {
      window.localStorage.setItem(
        USER_KEY,
        JSON.stringify({
          ...user,
          source: 'simulation'
        })
      );
    }
    emitAuthChanged();
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession() {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    emitAuthChanged();
  } catch {
    // Ignore storage errors
  }
}

export function formatRoleLabel(role) {
  switch (String(role || '').toLowerCase()) {
    case 'doctor':
      return 'Doctor';
    case 'caregiver':
      return 'Caregiver';
    case 'patient':
      return 'Patient';
    default:
      return 'Guest';
  }
}

/**
 * Performs 1-click simulation role sign-in against `/api/v1/auth/demo-login`.
 * Falls back cleanly to a local simulation session if the API server is offline.
 */
export async function performDemoLogin(role, apiBase = DEFAULT_API_BASE) {
  const normalizedRole = String(role || '').toLowerCase();
  const demoMeta = DEMO_ACCOUNTS.find((a) => a.role === normalizedRole) || DEMO_ACCOUNTS[0];

  try {
    const res = await fetch(`${apiBase}/api/v1/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: normalizedRole })
    });

    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.success && json?.data?.token && json?.data?.user) {
      setAuthSession(json.data.token, json.data.user);
      return { success: true, user: json.data.user, token: json.data.token };
    }
  } catch {
    // Offline fallback handled below
  }

  // Deterministic offline simulation fallback when API server is unavailable
  const fallbackUser = {
    id: `usr_sim_${demoMeta.role}_offline`,
    name: demoMeta.name,
    email: demoMeta.email,
    role: demoMeta.role,
    patientId: demoMeta.patientId,
    source: 'simulation'
  };
  const fallbackToken = `sim_offline_${demoMeta.role}_${Date.now()}`;
  setAuthSession(fallbackToken, fallbackUser);
  return { success: true, user: fallbackUser, token: fallbackToken, offlineFallback: true };
}
