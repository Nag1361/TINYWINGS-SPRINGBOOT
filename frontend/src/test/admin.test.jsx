import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import api, { refreshAccessToken } from '../services/api';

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

describe('Phase 9 Admin Foundation UI & Role Guards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('blocks normal PARENT users from accessing /admin routes', async () => {
    refreshAccessToken.mockResolvedValue({
      accessToken: 'parent-jwt',
      user: { id: 1, parentId: 10, email: 'parent@example.com', fullName: 'Parent User', role: 'PARENT' },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/403 · Access Denied/i)).toBeInTheDocument();
    expect(screen.getByText(/Administrator Access Required/i)).toBeInTheDocument();
  });

  it('renders dedicated AdminLayout, limited overview stats, and filterable audit logs for ADMIN users', async () => {
    refreshAccessToken.mockResolvedValue({
      accessToken: 'admin-jwt',
      user: { id: 99, parentId: null, email: 'admin@tinywings.test', fullName: 'Platform Administrator', role: 'ADMIN' },
    });

    api.get.mockImplementation((url) => {
      if (url === '/admin/overview') {
        return Promise.resolve({
          data: {
            data: {
              totalUsers: 14,
              parentAccounts: 13,
              adminAccounts: 1,
              totalCategories: 5,
              activeRetailers: 4,
              totalCuratedProducts: 0,
              activeCuratedProducts: 0,
              totalWishlistSaves: 0,
            },
          },
        });
      }
      if (url === '/admin/audit-logs') {
        return Promise.resolve({
          data: {
            data: [
              {
                id: 1,
                adminUserId: 99,
                action: 'CREATE_CATEGORY',
                entityType: 'ProductCategory',
                entityId: 3,
                summary: 'Added Feeding & Nursing taxonomy',
                createdAt: '2026-12-08T10:00:00Z',
              },
              {
                id: 2,
                adminUserId: 99,
                action: 'UPDATE_RETAILER',
                entityType: 'Retailer',
                entityId: 1,
                summary: 'Verified allowlisted domains for Amazon India',
                createdAt: '2026-12-08T10:05:00Z',
              },
            ],
          },
        });
      }
      return Promise.reject(new Error(`Unexpected URL ${url}`));
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Platform Administration/i)).toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
    expect(screen.getByText(/Privacy Boundary/i)).toBeInTheDocument();
    // Ensure parent PHI endpoints are never queried by Admin UI
    expect(api.get).not.toHaveBeenCalledWith('/babies');

    fireEvent.click(screen.getByRole('link', { name: /Audit Logs/i }));
    expect(await screen.findByText(/Administrative Audit Logs/i)).toBeInTheDocument();
    expect(screen.getByText('CREATE_CATEGORY')).toBeInTheDocument();
    expect(screen.getByText('UPDATE_RETAILER')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Filter by action, entity, or summary/i), {
      target: { value: 'Amazon' },
    });
    await waitFor(() => {
      expect(screen.queryByText('CREATE_CATEGORY')).not.toBeInTheDocument();
      expect(screen.getByText('UPDATE_RETAILER')).toBeInTheDocument();
    });
  });

  it('redirects ADMIN directly to /admin upon signing in via LoginPage', async () => {
    refreshAccessToken.mockRejectedValue(new Error('No session'));
    api.post.mockResolvedValue({
      data: {
        data: {
          accessToken: 'admin-jwt',
          user: { id: 99, parentId: null, email: 'admin@tinywings.test', fullName: 'Platform Administrator', role: 'ADMIN' },
        },
      },
    });
    api.get.mockResolvedValue({
      data: {
        data: {
          totalUsers: 5,
          parentAccounts: 4,
          adminAccounts: 1,
          totalCategories: 5,
          activeRetailers: 4,
          totalCuratedProducts: 0,
          activeCuratedProducts: 0,
          totalWishlistSaves: 0,
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: 'admin@tinywings.test' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'AdminBootPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText(/Platform Administration/i)).toBeInTheDocument();
  });
});
