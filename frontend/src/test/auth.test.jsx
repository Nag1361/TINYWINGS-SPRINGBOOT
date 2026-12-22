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

function renderAt(route) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 1 Authentication Flows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearAccessToken();
    refreshAccessToken.mockRejectedValue(new Error('No session'));
  });

  it('redirects unauthenticated users from protected /dashboard to /login', async () => {
    renderAt('/dashboard');

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('allows signing in and displays the authenticated dashboard', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          accessToken: 'jwt-123',
          tokenType: 'Bearer',
          expiresInSeconds: 900,
          user: {
            userId: 1,
            parentId: 1,
            email: 'aarav@example.com',
            fullName: 'Aarav Sharma',
            role: 'PARENT',
            preferredUnits: 'METRIC',
            timezone: 'UTC',
            aiConsentGiven: false,
          },
        },
      },
    });

    renderAt('/login');

    fireEvent.change(await screen.findByLabelText(/email address/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'SecurePass1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('heading', { name: /welcome back, aarav sharma/i })).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'aarav@example.com',
      password: 'SecurePass1',
    });
  });

  it('validates registration password policy before submitting', async () => {
    renderAt('/register');

    fireEvent.change(await screen.findByLabelText(/full name/i), {
      target: { value: 'Meera Nair' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'meera@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'weak' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/8–72 characters/i);
    expect(api.post).not.toHaveBeenCalled();
  });

  it('restores session via refresh cookie and loads parent profile', async () => {
    refreshAccessToken.mockResolvedValueOnce({
      accessToken: 'jwt-restored',
      user: {
        userId: 2,
        parentId: 2,
        email: 'meera@example.com',
        fullName: 'Meera Nair',
        role: 'PARENT',
        preferredUnits: 'METRIC',
        timezone: 'Asia/Kolkata',
        aiConsentGiven: false,
      },
    });
    api.get.mockImplementation((url) => {
      if (url === '/babies') {
        return Promise.resolve({ data: { success: true, data: [] } });
      }
      return Promise.resolve({
        data: {
          success: true,
          data: {
            id: 2,
            userId: 2,
            email: 'meera@example.com',
            fullName: 'Meera Nair',
            phone: '+91-9876543210',
            relationshipToChild: 'Mother',
            preferredUnits: 'METRIC',
            timezone: 'Asia/Kolkata',
            aiConsentGiven: false,
          },
        },
      });
    });

    renderAt('/profile');

    await waitFor(() => {
      expect(screen.getByLabelText(/full name/i)).toHaveValue('Meera Nair');
    });
    expect(screen.getByLabelText(/phone number/i)).toHaveValue('+91-9876543210');
  });
});
