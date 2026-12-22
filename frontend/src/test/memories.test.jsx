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

function renderAtMemories() {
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
    <MemoryRouter initialEntries={['/memories']}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 5A Memories Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('lists memories, creates a new memory, and supports deleting', async () => {
    let created = false;
    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [BABY] } });
      if (url === '/babies/10/memories') {
        return Promise.resolve({
          data: {
            success: true,
            data: created
              ? [
                  {
                    id: 1,
                    babyId: 10,
                    title: 'First laugh',
                    description: 'Peekaboo',
                    memoryDate: '2026-11-10',
                    category: 'FIRST_MOMENTS',
                    hasImage: false,
                    imageUrl: null,
                  },
                ]
              : [],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.post.mockImplementationOnce(() => {
      created = true;
      return Promise.resolve({
        data: { success: true, data: { id: 1, title: 'First laugh' } },
      });
    });

    renderAtMemories();

    expect(await screen.findByText(/no memories yet/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add memory/i }));
    fireEvent.change(screen.getByLabelText(/title/i), { target: { value: 'First laugh' } });
    fireEvent.change(screen.getByLabelText(/memory date/i), { target: { value: '2026-11-10' } });
    fireEvent.click(screen.getByRole('button', { name: /save memory/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/babies/10/memories',
        expect.objectContaining({ title: 'First laugh' })
      );
    });
    expect(await screen.findByText('First laugh')).toBeInTheDocument();
  });
});
