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

describe('Phase 5E Account Settings & Privacy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('loads settings, saves preferences, exports JSON data, and deletes account after confirmation', async () => {
    refreshAccessToken.mockResolvedValue({
      accessToken: 'jwt-parent',
      user: {
        userId: 1,
        parentId: 1,
        fullName: 'Rhea Parent',
        email: 'rhea@example.com',
        role: 'PARENT',
        preferredUnits: 'METRIC',
        timezone: 'UTC',
      },
    });

    api.get.mockImplementation((url) => {
      if (url === '/babies') {
        return Promise.resolve({
          data: {
            data: [{ id: 10, name: 'Aarav', dateOfBirth: '2026-06-01', ageSummary: '6 months' }],
          },
        });
      }
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { data: { unreadCount: 0 } } });
      }
      if (url === '/parents/profile') {
        return Promise.resolve({
          data: {
            data: {
              email: 'rhea@example.com',
              fullName: 'Rhea Parent',
              phone: '555-0100',
              relationshipToChild: 'Mother',
            },
          },
        });
      }
      if (url === '/settings/preferences') {
        return Promise.resolve({
          data: {
            data: {
              preferredUnits: 'METRIC',
              timezone: 'UTC',
              aiConsentGiven: false,
              vaccinationRemindersEnabled: true,
              appointmentRemindersEnabled: true,
              milestoneRemindersEnabled: true,
              reminderLeadDays: 3,
            },
          },
        });
      }
      if (url === '/settings/export-data') {
        return Promise.resolve({
          data: {
            data: {
              exportedAt: '2026-12-07T10:00:00Z',
              profile: { email: 'rhea@example.com', fullName: 'Rhea Parent' },
              babies: [],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    api.put.mockResolvedValue({
      data: {
        data: {
          preferredUnits: 'IMPERIAL',
          timezone: 'Asia/Kolkata',
          aiConsentGiven: true,
          vaccinationRemindersEnabled: true,
          appointmentRemindersEnabled: true,
          milestoneRemindersEnabled: true,
          reminderLeadDays: 5,
        },
      },
    });
    api.delete.mockResolvedValue({ data: { success: true } });

    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-json');
    URL.revokeObjectURL = vi.fn();
    const anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/settings']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Account Settings & Privacy/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Preferred Units/i), { target: { value: 'IMPERIAL' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Preferences/i }));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        '/settings/preferences',
        expect.objectContaining({ preferredUnits: 'IMPERIAL' })
      );
      expect(screen.getByText(/Preferences & privacy choices saved/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Download Personal Data/i }));
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/settings/export-data');
      expect(screen.getByText(/Personal data export downloaded as JSON/i)).toBeInTheDocument();
    });

    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    anchorClickSpy.mockRestore();

    // Account deletion modal
    fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));
    fireEvent.change(screen.getByLabelText(/Confirm Current Password/i), {
      target: { value: 'SecurePass1' },
    });
    fireEvent.change(screen.getByLabelText(/Type DELETE MY ACCOUNT/i), {
      target: { value: 'DELETE MY ACCOUNT' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Permanently Delete$/i }));

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/settings/account', {
        data: { currentPassword: 'SecurePass1', confirmation: 'DELETE MY ACCOUNT' },
      });
    });
  });
});
