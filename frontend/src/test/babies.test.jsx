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
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
    refreshAccessToken: vi.fn(),
  };
});

function renderAuthenticatedAt(route) {
  refreshAccessToken.mockResolvedValueOnce({
    accessToken: 'jwt-parent',
    user: {
      userId: 1,
      parentId: 1,
      email: 'parent@example.com',
      fullName: 'Aarav Sharma',
      role: 'PARENT',
      preferredUnits: 'METRIC',
      timezone: 'UTC',
      aiConsentGiven: false,
    },
  });

  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 2 Baby Management Flows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('shows onboarding form when no babies exist and creates first baby', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { success: true, data: { unreadCount: 0 } } });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });
    api.post.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          id: 10,
          parentId: 1,
          name: 'Anya',
          dateOfBirth: '2026-06-01',
          ageMonths: 6,
          ageSummary: '6 months',
          sex: 'FEMALE',
          birthWeightKg: 3.2,
          birthHeightCm: 50.0,
          bloodGroup: 'O+',
          hasPhoto: false,
          photoUrl: null,
          notes: null,
        },
      },
    });

    renderAuthenticatedAt('/babies');

    expect(await screen.findByRole('heading', { name: /add your first baby profile/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/baby's name/i), { target: { value: 'Anya' } });
    fireEvent.change(screen.getByLabelText(/date of birth/i), { target: { value: '2026-06-01' } });
    fireEvent.click(screen.getByRole('button', { name: /add my first baby/i }));

    expect(await screen.findByRole('heading', { name: 'Anya' })).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith(
      '/babies',
      expect.objectContaining({ name: 'Anya', dateOfBirth: '2026-06-01' })
    );
  });

  it('switches active baby via topbar switcher and supports editing', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { success: true, data: { unreadCount: 0 } } });
      }
      if (url === '/babies') {
        return Promise.resolve({
          data: {
            success: true,
            data: [
              {
                id: 10,
                parentId: 1,
                name: 'Anya',
                dateOfBirth: '2026-06-01',
                ageMonths: 6,
                ageSummary: '6 months',
                sex: 'FEMALE',
                birthWeightKg: 3.2,
                birthHeightCm: 50,
                bloodGroup: 'O+',
                hasPhoto: false,
                photoUrl: null,
                notes: null,
              },
              {
                id: 11,
                parentId: 1,
                name: 'Kabir',
                dateOfBirth: '2025-01-15',
                ageMonths: 22,
                ageSummary: '1 year 10 months',
                sex: 'MALE',
                birthWeightKg: 3.5,
                birthHeightCm: 51,
                bloodGroup: 'A+',
                hasPhoto: false,
                photoUrl: null,
                notes: null,
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });
    api.put.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          id: 10,
          parentId: 1,
          name: 'Anya S.',
          dateOfBirth: '2026-06-01',
          ageMonths: 6,
          ageSummary: '6 months',
          sex: 'FEMALE',
          birthWeightKg: 3.2,
          birthHeightCm: 50,
          bloodGroup: 'O+',
          hasPhoto: false,
          photoUrl: null,
          notes: 'Updated',
        },
      },
    });

    renderAuthenticatedAt('/babies');

    const switcher = await screen.findByLabelText(/active child/i);
    expect(switcher).toHaveValue('10');

    fireEvent.change(switcher, { target: { value: '11' } });
    await waitFor(() => {
      expect(switcher).toHaveValue('11');
    });

    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    fireEvent.click(editButtons[0]);

    fireEvent.change(screen.getByLabelText(/baby's name/i), { target: { value: 'Anya S.' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByRole('heading', { name: 'Anya S.' })).toBeInTheDocument();
  });
});
