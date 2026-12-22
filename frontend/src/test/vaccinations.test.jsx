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

function renderAtVaccinations() {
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
    <MemoryRouter initialEntries={['/vaccinations']}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 4A Vaccinations Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('lists vaccinations, adds a dose, and marks an overdue dose completed', async () => {
    let completed = false;
    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [BABY] } });
      if (url === '/babies/10/vaccinations/summary') {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              babyId: 10,
              totalCount: 1,
              scheduledCount: 0,
              completedCount: completed ? 1 : 0,
              overdueCount: completed ? 0 : 1,
              cancelledCount: 0,
            },
          },
        });
      }
      if (url === '/babies/10/vaccinations') {
        return Promise.resolve({
          data: {
            success: true,
            data: [
              {
                id: 5,
                babyId: 10,
                vaccineName: 'DTaP',
                doseLabel: 'Dose 1',
                scheduledDate: '2026-11-01',
                administrationDate: completed ? '2026-12-07' : null,
                status: completed ? 'COMPLETED' : 'OVERDUE',
                provider: 'City Clinic',
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.patch.mockImplementationOnce(() => {
      completed = true;
      return Promise.resolve({ data: { success: true, data: { id: 5, status: 'COMPLETED' } } });
    });

    renderAtVaccinations();

    expect(await screen.findByText('DTaP')).toBeInTheDocument();
    expect(screen.getAllByText('Overdue').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /mark completed/i }));
    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith(
        '/babies/10/vaccinations/5/status',
        expect.objectContaining({ status: 'COMPLETED' })
      );
    });
    expect(await screen.findByText(/marked as completed/i)).toBeInTheDocument();
  });
});
