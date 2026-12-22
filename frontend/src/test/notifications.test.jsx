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

function renderAtNotifications() {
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
    <MemoryRouter initialEntries={['/notifications']}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 5B Notifications Centre & Header Bell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('displays unread count badge, lists reminders, and marks a reminder as read', async () => {
    let read = false;
    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [] } });
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { success: true, data: { unreadCount: read ? 0 : 1 } } });
      }
      if (url === '/notifications') {
        return Promise.resolve({
          data: {
            success: true,
            data: [
              {
                id: 31,
                babyId: 10,
                babyName: 'Ira',
                type: 'VACCINATION_DUE',
                title: 'Upcoming vaccination: DTaP',
                message: "Ira's DTaP dose is scheduled for tomorrow.",
                referenceId: 5,
                read,
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.patch.mockImplementationOnce(() => {
      read = true;
      return Promise.resolve({ data: { success: true, data: { id: 31, read: true } } });
    });

    renderAtNotifications();

    expect(await screen.findByText('Upcoming vaccination: DTaP')).toBeInTheDocument();
    expect(screen.getByTestId('unread-badge')).toHaveTextContent('1');

    fireEvent.click(screen.getByRole('button', { name: /^mark read$/i }));
    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/notifications/31/read');
    });
    await waitFor(() => {
      expect(screen.queryByTestId('unread-badge')).not.toBeInTheDocument();
    });
  });
});
