import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import api, { clearAccessToken, refreshAccessToken } from '../services/api';

vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => (
      <div style={{ width: 600, height: 240 }}>{children}</div>
    ),
  };
});

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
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

function renderAtActivities() {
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
    <MemoryRouter initialEntries={['/activities']}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 4C Activities Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('displays today summary and quick-logs a diaper change', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [BABY] } });
      if (url === '/babies/10/activities/summary') {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              babyId: 10,
              date: '2026-12-07',
              totalActivities: 2,
              totalSleepMinutes: 90,
              feedingCount: 1,
              diaperCount: 0,
              weeklyBreakdown: [
                { date: '2026-12-07', sleepMinutes: 90, feedingCount: 1, diaperCount: 0 },
              ],
            },
          },
        });
      }
      if (url === '/babies/10/activities') {
        return Promise.resolve({
          data: {
            success: true,
            data: [
              {
                id: 3,
                babyId: 10,
                activityType: 'SLEEP',
                startTime: '2026-12-07T08:00:00Z',
                endTime: '2026-12-07T09:30:00Z',
                durationMinutes: 90,
                notes: 'Morning nap',
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.post.mockResolvedValueOnce({
      data: { success: true, data: { id: 4, activityType: 'DIAPER', diaperType: 'WET' } },
    });

    renderAtActivities();

    expect((await screen.findAllByText('1h 30m')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Morning nap')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /quick log diaper/i }));
    fireEvent.click(screen.getByRole('button', { name: /save activity/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/babies/10/activities',
        expect.objectContaining({ activityType: 'DIAPER', diaperType: 'WET' })
      );
    });
  });
});
