import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import LoginPage from '../src/app/login/page';
import NavbarAuthStatus from '../src/components/NavbarAuthStatus';
import RoleGuard from '../src/components/RoleGuard';
import { clearAuthSession, setAuthSession, getAuthUser } from '../src/lib/auth';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn()
  })
}));

describe('RBAC Authentication & Session Components (TASK-M8-01)', () => {
  beforeEach(() => {
    clearAuthSession();
    mockPush.mockClear();
    global.fetch = jest.fn((url) => {
      if (url.includes('/api/v1/auth/demo-login')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: {
                token: 'jwt_demo_doctor',
                user: {
                  id: 'usr_sim_doctor_01',
                  name: 'Dr. Evelyn Reed, MD',
                  email: 'doctor@glucoguard.sim',
                  role: 'doctor',
                  source: 'simulation'
                }
              }
            })
        });
      }
      if (url.includes('/api/v1/auth/login')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: {
                token: 'jwt_login_caregiver',
                user: {
                  id: 'usr_sim_caregiver_01',
                  name: 'Abdul Ashik (Primary Caregiver)',
                  email: 'caregiver@glucoguard.sim',
                  role: 'caregiver',
                  source: 'simulation'
                }
              }
            })
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true, data: {} })
      });
    });
  });

  afterEach(() => {
    clearAuthSession();
    jest.clearAllMocks();
  });

  it('renders /login page with accessible Sign In form, Create Account tab, and 1-click simulation roles', () => {
    const { container } = render(<LoginPage />);

    expect(screen.getByText(/Clinical Portal Sign In/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'current-password');

    // Toggle password visibility button
    const toggleBtn = screen.getByRole('button', { name: /Show password/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');

    // 1-Click role cards
    expect(screen.getByRole('button', { name: /Sign In as Patient/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In as Caregiver/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In as Doctor/i })).toBeInTheDocument();

    // Switch to Create Account tab
    fireEvent.click(screen.getByRole('tab', { name: /Create Account/i }));
    expect(screen.getByLabelText(/Full Name/i)).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText(/Create Password/i)).toHaveAttribute('autocomplete', 'new-password');

    // Zero emojis
    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
    expect(emojiRegex.test(container.innerHTML)).toBe(false);
  });

  it('completes 1-click Doctor simulation login and redirects to /clinical', async () => {
    render(<LoginPage />);

    fireEvent.click(screen.getByRole('button', { name: /Sign In as Doctor/i }));

    await waitFor(() => {
      expect(getAuthUser()?.role).toBe('doctor');
      expect(mockPush).toHaveBeenCalledWith('/clinical');
    });
  });

  it('displays Sign In when unauthenticated and Sign Out when authenticated in NavbarAuthStatus', async () => {
    const { rerender } = render(<NavbarAuthStatus />);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Sign In/i })).toBeInTheDocument();
    });

    act(() => {
      setAuthSession('jwt_123', {
        id: 'u1',
        name: 'Dr. Evelyn Reed, MD',
        role: 'doctor'
      });
    });
    rerender(<NavbarAuthStatus />);

    await waitFor(() => {
      expect(screen.getByText('Doctor')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Sign Out/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Sign Out/i }));
    await waitFor(() => {
      expect(getAuthUser()).toBeNull();
    });
  });

  it('RoleGuard restricts patient access and renders protected children for allowed role', async () => {
    setAuthSession('jwt_pat', { id: 'p1', name: 'Alex', role: 'patient' });
    render(
      <RoleGuard allowedRoles={['doctor']} portalTitle="Doctor AGP Clinical Portal">
        <div>Authorized Clinical Content</div>
      </RoleGuard>
    );

    await waitFor(() => {
      expect(screen.getByText('Access Restricted (RBAC)')).toBeInTheDocument();
    });
    expect(screen.queryByText('Authorized Clinical Content')).not.toBeInTheDocument();
  });
});
