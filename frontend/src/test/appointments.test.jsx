import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import api, { clearAccessToken, refreshAccessToken } from '../services/api';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
    refreshAccessToken: vi.fn(),
  };
});

const BABY = {
  id: 10,
  parentId: 1,
  name: 'Ira',
  dateOfBirth: '2026-06-01',
  ageMonths: 6,
  ageSummary: '6 months',
  sex: 'FEMALE',
  hasPhoto: false,
  photoUrl: null,
};

function renderAtAppointments() {
  refreshAccessToken.mockResolvedValueOnce({
    accessToken: 'jwt-parent',
    user: {
      userId: 1,
      parentId: 1,
      email: 'kavya@example.com',
      fullName: 'Kavya Rao',
      role: 'PARENT',
      preferredUnits: 'METRIC',
      timezone: 'UTC',
    },
  });
  return render(
    <MemoryRouter initialEntries={['/appointments']}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 4E Appointments Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('displays next appointment and marks visit completed', async () => {
    let completed = false;
    const appt = {
      id: 21,
      babyId: 10,
      doctorName: 'Dr. Priya Menon',
      specialty: 'Pediatrics',
      clinicName: 'Rainbow Clinic',
      appointmentTime: '2026-12-20T10:00:00Z',
      reason: '6-month checkup',
      status: 'SCHEDULED',
    };

    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [BABY] } });
      if (url === '/babies/10/appointments/upcoming') {
        return Promise.resolve({
          data: { success: true, data: completed ? [] : [appt] },
        });
      }
      if (url === '/babies/10/appointments') {
        return Promise.resolve({
          data: {
            success: true,
            data: [{ ...appt, status: completed ? 'COMPLETED' : 'SCHEDULED' }],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.patch.mockImplementationOnce(() => {
      completed = true;
      return Promise.resolve({
        data: { success: true, data: { ...appt, status: 'COMPLETED' } },
      });
    });

    renderAtAppointments();

    expect(await screen.findByText(/next scheduled visit/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Dr\. Priya Menon/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /^complete$/i }));
    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/babies/10/appointments/21/status', {
        status: 'COMPLETED',
      });
    });
    expect(await screen.findByText(/marked as completed/i)).toBeInTheDocument();
  });
});
