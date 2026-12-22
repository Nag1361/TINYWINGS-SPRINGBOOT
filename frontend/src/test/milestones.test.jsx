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

function renderAtMilestones() {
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
    <MemoryRouter initialEntries={['/milestones']}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 4B Milestones Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('renders milestones by category and marks a milestone achieved', async () => {
    let achieved = false;
    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [BABY] } });
      if (url === '/babies/10/milestones/summary') {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              babyId: 10,
              totalCount: 1,
              plannedCount: 0,
              inProgressCount: achieved ? 0 : 1,
              achievedCount: achieved ? 1 : 0,
              byCategory: [{ category: 'PHYSICAL', total: 1, achieved: achieved ? 1 : 0 }],
              recentAchieved: achieved
                ? [{ id: 8, title: 'Rolls over', category: 'PHYSICAL', achievedDate: '2026-12-07' }]
                : [],
            },
          },
        });
      }
      if (url === '/babies/10/milestones') {
        return Promise.resolve({
          data: {
            success: true,
            data: [
              {
                id: 8,
                babyId: 10,
                title: 'Rolls over',
                category: 'PHYSICAL',
                status: achieved ? 'ACHIEVED' : 'IN_PROGRESS',
                achievedDate: achieved ? '2026-12-07' : null,
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.patch.mockImplementationOnce(() => {
      achieved = true;
      return Promise.resolve({ data: { success: true, data: { id: 8, status: 'ACHIEVED' } } });
    });

    renderAtMilestones();

    expect(await screen.findByText('Rolls over')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /mark achieved/i }));

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith(
        '/babies/10/milestones/8/status',
        expect.objectContaining({ status: 'ACHIEVED' })
      );
    });
    expect(await screen.findByText(/marked as achieved/i)).toBeInTheDocument();
  });
});
