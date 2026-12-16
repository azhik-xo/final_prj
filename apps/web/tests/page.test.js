import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import PatientDashboard from '../src/app/page';
import SimulatorPage from '../src/app/simulator/page';
import AppShell from '../src/components/AppShell';
import GlucoseArcGauge from '../src/components/GlucoseArcGauge';
import GlucoseChart from '../src/components/GlucoseChart';
import TirDonutCard from '../src/components/TirDonutCard';

jest.mock('next/navigation', () => ({
  usePathname: () => '/'
}));

if (typeof global.ResizeObserver === 'undefined') {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Mock socket.io-client with event handler capture for disconnect/reconnect testing
const socketHandlers = {};
jest.mock('socket.io-client', () => {
  const mockSocket = {
    on: jest.fn((event, handler) => {
      socketHandlers[event] = handler;
    }),
    off: jest.fn(),
    emit: jest.fn(),
    disconnect: jest.fn(),
  };
  const mockIo = jest.fn(() => mockSocket);
  return {
    __esModule: true,
    default: mockIo,
    io: mockIo,
  };
});

// Mock fetch globally
beforeEach(() => {
  global.fetch = jest.fn((url) => {
    if (url.includes('/personas')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            data: [
              { id: 'VP-01', name: 'Healthy Individual', baseline: 95, deviceId: 'CGM-SENSOR-VP01', targetRange: { low: 70, high: 140 }, volatility: 1.0, description: 'Normal baseline' },
              { id: 'VP-03', name: 'Brittle Type 1', baseline: 140, deviceId: 'CGM-SENSOR-VP03', targetRange: { low: 70, high: 180 }, volatility: 2.2, description: 'High volatility' }
            ]
          })
      });
    }
    if (url.includes('/status')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            data: { isRunning: false, isPaused: false, personaId: 'VP-03' }
          })
      });
    }
    if (url.includes('/prediction')) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            data: {
              currentGlucose: 125,
              trend: { rateOfChange: 0.5, category: 'stable', arrow: '→', momentum: 'steady' },
              predictions: [
                { minutesAhead: 15, projectedGlucose: 132, lowerBound: 122, upperBound: 142 },
                { minutesAhead: 30, projectedGlucose: 140, lowerBound: 126, upperBound: 154 },
                { minutesAhead: 45, projectedGlucose: 148, lowerBound: 130, upperBound: 166 }
              ],
              breachWarning: {
                breachPredicted: false,
                severity: 'safe',
                message: 'Target Glycemic Stability Projected'
              },
              modelMetrics: { mae: 4.65, rmse: 6.32, zeroLeakageValidated: true },
              anomaly: { is_anomaly: false }
            }
          })
      });
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ data: [] })
    });
  });
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('PatientDashboard Component (Clinical View - Route Isolation)', () => {
  it('renders clean clinical patient dashboard header and disclaimer', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent(/Patient Continuous Glucose Monitor/i);
    });

    // Check Simulation safety notice
    expect(screen.getByText(/Non-Clinical Simulation Prototype Notice/i)).toBeInTheDocument();
  });

  it('ensures simulator control buttons are NOT in the Patient Dashboard (Clean Patient Separation)', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
    });

    // Simulator controls should NOT be present on the patient dashboard
    expect(screen.queryByRole('button', { name: /Start Simulation/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Stop Engine/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Inject Meal Spike/i })).not.toBeInTheDocument();
  });

  it('renders AI Predictive Early-Warning card with multi-step forecasts', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/AI Trajectory Forecast & Predictive Early-Warning/i)).toBeInTheDocument();
    });

    // Forecast horizons
    expect(screen.getByText(/\+15 Minutes/i)).toBeInTheDocument();
    expect(screen.getByText(/\+30 Minutes/i)).toBeInTheDocument();
    expect(screen.getByText(/\+45 Minutes/i)).toBeInTheDocument();

    // Accuracy metrics
    expect(screen.getByText(/MAE:/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Zero-Leakage/i).length).toBeGreaterThan(0);
  });

  it('renders metric cards with clinical labels and simulation source badge', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/Interstitial Glucose/i)).toBeInTheDocument();
    });

    expect(screen.getAllByText(/simulation/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Metabolic Status/i)).toBeInTheDocument();
  });

  it('switches chart horizons (1H, 3H, 6H, 24H) and requests backfilled telemetry', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('horizon-6h')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('horizon-6h'));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/cgm/history?hours=6&backfill=true')
      );
      expect(screen.getByTestId('horizon-24h')).not.toBeDisabled();
    });

    fireEvent.click(screen.getByTestId('horizon-24h'));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/cgm/history?hours=24&backfill=true')
      );
    });
  });

  it('shows telemetry gap buffering banner when socket disconnects after receiving telemetry and resyncs on reconnect', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      expect(typeof socketHandlers['cgm:reading']).toBe('function');
    });

    act(() => {
      socketHandlers['connect']?.();
      socketHandlers['cgm:reading']?.({
        glucose: 124,
        rateOfChange: 0.2,
        trendArrow: '→',
        timestamp: new Date().toISOString(),
        source: 'simulation'
      });
    });

    act(() => {
      socketHandlers['disconnect']?.();
    });

    await waitFor(() => {
      expect(screen.getByTestId('telemetry-gap-banner')).toBeInTheDocument();
      expect(screen.getByText(/Telemetry Connection Interrupted/i)).toBeInTheDocument();
    });

    act(() => {
      socketHandlers['connect']?.();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('telemetry-gap-banner')).not.toBeInTheDocument();
    });
  });

  it('renders visual-first GlucoseArcGauge and TirDonutCard SVG aids on Clinical View', async () => {
    render(<PatientDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('glucose-arc-gauge')).toBeInTheDocument();
      expect(screen.getByTestId('tir-donut-card')).toBeInTheDocument();
    });

    expect(screen.getByTestId('glucose-arc-gauge').querySelector('svg')).toBeInTheDocument();
    expect(screen.getByTestId('tir-donut-card').querySelector('svg')).toBeInTheDocument();
    expect(screen.getByText(/In Target \(70–180\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('battery-cell-meter').children.length).toBe(5);
    expect(screen.getByTestId('signal-strength-bars').children.length).toBe(3);
  });
});

describe('Visual-First AppShell & SVG Telemetry Widgets (TASK-UI-PHASE1)', () => {
  it('renders grouped left sidebar navigation and interactive Safety Notice dialog in AppShell', async () => {
    const { container } = render(
      <AppShell>
        <div>Dashboard Child</div>
      </AppShell>
    );

    expect(screen.getAllByText('Monitoring').length).toBeGreaterThan(0);
    expect(screen.getAllByText('AI Planners').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Care & Safety').length).toBeGreaterThan(0);
    expect(screen.getByText(/SIMULATION MODE/i)).toBeInTheDocument();

    const safetyTrigger = screen.getByTestId('safety-notice-trigger');
    fireEvent.click(safetyTrigger);

    await waitFor(() => {
      expect(
        screen.getByText(/Simulation & Clinical Safety Boundary \(ADR-007\)/i)
      ).toBeVisible();
    });

    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
    expect(emojiRegex.test(container.innerHTML)).toBe(false);
  });

  it('renders GlucoseArcGauge and TirDonutCard accurately with live reading slices', () => {
    const mockReadings = [
      { glucose: 112, timestamp: '2026-12-16T05:00:00Z' },
      { glucose: 64, timestamp: '2026-12-16T05:05:00Z' },
      { glucose: 195, timestamp: '2026-12-16T05:10:00Z' },
      { glucose: 130, timestamp: '2026-12-16T05:15:00Z' }
    ];

    render(
      <>
        <GlucoseArcGauge reading={{ glucose: 130, rateOfChange: 0.4, trendArrow: '↗', source: 'simulation' }} />
        <TirDonutCard readings={mockReadings} reading={{ activeEvent: 'meal_spike' }} />
      </>
    );

    expect(screen.getByText('130')).toBeInTheDocument();
    expect(screen.getAllByText('50%').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('25%').length).toBe(2);
    expect(screen.getByText(/MEAL SPIKE/i)).toBeInTheDocument();
  });

  it('renders GlucoseChart Recharts ResponsiveContainer with explicit 300px height and no flex-1 collapse (TASK-UI-CHART-FIX)', () => {
    const sampleReadings = [
      { glucose: 112, timestamp: '2026-12-16T05:00:00Z', source: 'simulation' },
      { glucose: 124, timestamp: '2026-12-16T05:05:00Z', source: 'simulation' },
      { glucose: 138, timestamp: '2026-12-16T05:10:00Z', source: 'simulation' }
    ];

    const { container } = render(<GlucoseChart readings={sampleReadings} />);

    const responsiveContainer = container.querySelector('.recharts-responsive-container');
    expect(responsiveContainer).toBeInTheDocument();
    expect(responsiveContainer.style.height).toBe('300px');

    const chartWrapper = responsiveContainer.parentElement;
    expect(chartWrapper.className).toContain('shrink-0');
    expect(chartWrapper.className).not.toContain('flex-1');
  });
});

describe('SimulatorPage Component (/simulation Dedicated Route)', () => {
  it('renders simulator control buttons, persona selector, and event injectors in /simulation', async () => {
    render(<SimulatorPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Virtual CGM Simulator Lab/i);
    });

    // Start Simulation button in Simulator Lab
    expect(screen.getByRole('button', { name: /Start Simulation/i })).toBeInTheDocument();

    // Event injection triggers in Simulator Lab
    expect(screen.getByRole('button', { name: /Inject Carb Meal Spike/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Inject Hypo Drop/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Inject Intense Exercise/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Inject Rescue Carbs/i })).toBeInTheDocument();
  });
});
