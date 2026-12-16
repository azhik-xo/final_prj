import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import PatientDashboard from '../src/app/page';
import SimulatorPage from '../src/app/simulator/page';
import CaregiverPortalPage from '../src/app/caregiver/page';
import { setAuthSession, clearAuthSession } from '../src/lib/auth';
import { FALLBACK_PATIENTS } from '../src/lib/patientContext';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSearchParams: () => ({
    get: jest.fn(() => null)
  })
}));

if (typeof global.ResizeObserver === 'undefined') {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

const socketHandlers = {};
jest.mock('socket.io-client', () => {
  const mockSocket = {
    on: jest.fn((event, handler) => {
      socketHandlers[event] = handler;
    }),
    off: jest.fn(),
    emit: jest.fn(),
    disconnect: jest.fn()
  };
  const mockIo = jest.fn(() => mockSocket);
  return {
    __esModule: true,
    default: mockIo,
    io: mockIo
  };
});

describe('Unified 6-Patient Simulation Roster & Single-Patient Sync (TASK-PATIENT-ROSTER)', () => {
  beforeEach(() => {
    localStorage.clear();
    Object.keys(socketHandlers).forEach((k) => delete socketHandlers[k]);

    global.fetch = jest.fn((url, options) => {
      if (url.includes('/api/v1/simulator/personas')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ data: FALLBACK_PATIENTS })
        });
      }

      if (url.includes('/api/v1/simulator/status')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              data: {
                isRunning: true,
                isPaused: false,
                personaId: 'VP-03',
                patientName: 'Alex Morgan',
                userId: 'usr_patient_03'
              }
            })
        });
      }

      if (url.includes('/api/v1/simulator/select-patient') && options?.method === 'POST') {
        const body = JSON.parse(options.body);
        const match = FALLBACK_PATIENTS.find((p) => p.id === body.personaId) || FALLBACK_PATIENTS[2];
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              status: 'ok',
              source: 'simulation',
              data: {
                status: {
                  isRunning: true,
                  isPaused: false,
                  personaId: match.id,
                  patientName: match.patientName
                },
                selectedPatient: match
              }
            })
        });
      }

      if (url.includes('/api/v1/cgm/history')) {
        const isVp04 = url.includes('personaId=VP-04');
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              data: [
                {
                  glucose: isVp04 ? 196 : 148,
                  rateOfChange: isVp04 ? 0.9 : 0.2,
                  trend: isVp04 ? 'rising' : 'stable',
                  trendArrow: isVp04 ? '↑' : '→',
                  personaId: isVp04 ? 'VP-04' : 'VP-03',
                  userId: isVp04 ? 'usr_patient_04' : 'usr_patient_03',
                  deviceId: isVp04 ? 'VIRTUAL_CGM_VP04' : 'VIRTUAL_CGM_VP03',
                  timestamp: new Date().toISOString(),
                  source: 'simulation'
                }
              ]
            })
        });
      }

      if (url.includes('/api/v1/cgm/prediction')) {
        const isVp04 = url.includes('personaId=VP-04');
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              data: {
                personaId: isVp04 ? 'VP-04' : 'VP-03',
                currentGlucose: isVp04 ? 196 : 148,
                trend: { rateOfChange: 0.4, category: 'stable', arrow: '→' },
                predictions: [
                  { minutesAhead: 15, projectedGlucose: isVp04 ? 202 : 150, lowerBound: 140, upperBound: 215 },
                  { minutesAhead: 30, projectedGlucose: isVp04 ? 208 : 152, lowerBound: 138, upperBound: 225 },
                  { minutesAhead: 45, projectedGlucose: isVp04 ? 212 : 154, lowerBound: 135, upperBound: 230 }
                ],
                breachWarning: { breachPredicted: false, severity: 'safe', message: 'Stable trajectory' },
                modelMetrics: { mae: 4.5, rmse: 6.1, zeroLeakageValidated: true }
              }
            })
        });
      }

      if (url.includes('/api/v1/clinical/patients')) {
        const roster = FALLBACK_PATIENTS.map((p, idx) => ({
          ...p,
          currentGlucose: 95 + idx * 18,
          trend: 'stable',
          trendArrow: '→',
          rateOfChange: 0.2,
          statusCategory: 95 + idx * 18 > 180 ? 'high' : 'in_range',
          isActiveInDashboard: p.id === 'VP-03',
          isSimulating: p.id === 'VP-03',
          activeAlert: null,
          source: 'simulation'
        }));
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true, count: 6, data: roster })
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true, hasActiveAlert: false, data: [] })
      });
    });
  });

  afterEach(() => {
    clearAuthSession();
    jest.clearAllMocks();
  });

  it('renders Select Patient dropdown with all 6 named patients in Simulation Lab even while running', async () => {
    render(<SimulatorPage />);

    await waitFor(() => {
      expect(screen.getByText('1. Select Patient')).toBeInTheDocument();
    });

    const selectEl = screen.getByLabelText('Select Patient');
    expect(selectEl).toBeInTheDocument();
    expect(selectEl).not.toBeDisabled();
    expect(screen.getAllByRole('option').length).toBe(6);
    expect(screen.getByText(/Sarah Miller/)).toBeInTheDocument();
    expect(screen.getByText(/Arthur Chen/)).toBeInTheDocument();
    expect(screen.getByText(/Liam Carter/)).toBeInTheDocument();

    fireEvent.change(selectEl, { target: { value: 'VP-04' } });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/simulator/select-patient'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ personaId: 'VP-04' })
        })
      );
      expect(localStorage.getItem('glucoguard_active_patient_id')).toBe('VP-04');
    });
  });

  it('keeps PatientDashboard isolated to the active patient and ignores cross-patient socket events', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('active-patient-pill')).toHaveTextContent('VP-03 • Alex Morgan');
    });

    act(() => {
      socketHandlers['cgm:status']?.({
        isRunning: true,
        isPaused: false,
        personaId: 'VP-04'
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('active-patient-pill')).toHaveTextContent('VP-04 • Arthur Chen');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/cgm/history?hours=1&backfill=true&personaId=VP-04')
      );
    });

    // Inject mismatched reading from VP-01; Dashboard should ignore it cleanly
    act(() => {
      socketHandlers['cgm:reading']?.({
        glucose: 88,
        rateOfChange: 0.1,
        trendArrow: '→',
        personaId: 'VP-01',
        userId: 'usr_patient_01',
        deviceId: 'VIRTUAL_CGM_VP01',
        timestamp: new Date().toISOString(),
        source: 'simulation'
      });
    });

    expect(screen.queryByText('88')).not.toBeInTheDocument();
    expect(screen.getByTestId('active-patient-pill')).toHaveTextContent('VP-04 • Arthur Chen');
  });

  it('displays all 6 patients on Caregiver Portal with ACTIVE marker and Monitor on Dashboard action', async () => {
    setAuthSession('test_cg_jwt', {
      id: 'usr_sim_cg_01',
      name: 'Abdul Ashik (Primary Caregiver)',
      email: 'caregiver@glucoguard.sim',
      role: 'caregiver'
    });

    render(<CaregiverPortalPage />);

    await waitFor(() => {
      expect(screen.getByText('Sarah Miller')).toBeInTheDocument();
      expect(screen.getByText('Elena Vance')).toBeInTheDocument();
      expect(screen.getByText('Alex Morgan')).toBeInTheDocument();
      expect(screen.getByText('Arthur Chen')).toBeInTheDocument();
      expect(screen.getByText('Rajesh Patel')).toBeInTheDocument();
      expect(screen.getByText('Liam Carter')).toBeInTheDocument();
    });

    expect(screen.getByTestId('active-badge-VP-03')).toBeInTheDocument();
    expect(screen.getByTestId('glucose-marker-VP-04')).toBeInTheDocument();

    const monitorBtn = screen.getByRole('button', { name: 'Monitor Arthur Chen on Dashboard' });
    fireEvent.click(monitorBtn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/simulator/select-patient'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ personaId: 'VP-04' })
        })
      );
    });
  });
});
