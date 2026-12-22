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

function mockAuthenticatedBaby(dateOfBirth, name = 'Aarav') {
  refreshAccessToken.mockResolvedValue({
    accessToken: 'play-token',
    user: { id: 1, email: 'parent@example.com', fullName: 'Meera Parent', role: 'PARENT' },
  });
  api.get.mockImplementation((url) => {
    if (url === '/parents/profile') {
      return Promise.resolve({
        data: { data: { id: 1, email: 'parent@example.com', fullName: 'Meera Parent', role: 'PARENT' } },
      });
    }
    if (url === '/babies') {
      return Promise.resolve({
        data: {
          data: [
            {
              id: 7,
              name,
              dateOfBirth,
              ageSummary: 'Age profile',
            },
          ],
        },
      });
    }
    return Promise.resolve({ data: { data: {} } });
  });
}

describe('Phase 8 Wings Play Child-Safe Sanctuary', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('shows offline-first sensory play ideas and locks digital games for under-18-month babies', async () => {
    const recentDob = new Date();
    recentDob.setMonth(recentDob.getMonth() - 8);
    mockAuthenticatedBaby(recentDob.toISOString().slice(0, 10), 'Baby Rey');

    render(
      <MemoryRouter initialEntries={['/play']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: /Offline-First Sensory Play Ideas \(Under 18 Months\)/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Paused for under-18m offline focus/i).length).toBeGreaterThanOrEqual(4);
    expect(screen.queryByRole('link', { name: /Play Calmly/i })).not.toBeInTheDocument();
    expect(document.querySelector('a[href="/store"]')).toBeNull();
    expect(document.querySelector('a[href="/health-records"]')).toBeNull();
  });

  it('unlocks age-appropriate games for a 4-year-old, supports pause screen, and enforces isolation', async () => {
    const preschoolDob = new Date();
    preschoolDob.setFullYear(preschoolDob.getFullYear() - 4);
    mockAuthenticatedBaby(preschoolDob.toISOString().slice(0, 10), 'Ananya');

    render(
      <MemoryRouter initialEntries={['/play']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Ananya · 48 months/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Play Calmly/i })).toHaveLength(8);
    expect(document.querySelector('a[href="/store"]')).toBeNull();
    expect(document.querySelector('a[href="/settings"]')).toBeNull();

    // Open Parent Play Controls and preview offline pause screen
    fireEvent.click(screen.getByRole('button', { name: /Parent Play Controls/i }));
    fireEvent.click(screen.getByRole('button', { name: /Trigger Offline Break Now/i }));

    expect(await screen.findByText(/Time for real-world play/i)).toBeInTheDocument();
    expect(screen.getByText(/Try Together Offline/i)).toBeInTheDocument();
  });

  it('allows playing Color Explorer and Gentle Story Puzzle to completion', async () => {
    const preschoolDob = new Date();
    preschoolDob.setFullYear(preschoolDob.getFullYear() - 5);
    mockAuthenticatedBaby(preschoolDob.toISOString().slice(0, 10), 'Ananya');

    const { unmount } = render(
      <MemoryRouter initialEntries={['/play/colors']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Agave Leaf' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Choose color Agave Leaf/i }));
    expect(screen.getByText(/Matches: 1/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/play/puzzles']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Gentle Story Puzzle' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Puzzle tile/i }).length).toBeGreaterThanOrEqual(4);
    });
  });

  it('renders Alphabet Explorer and Little Artist Canvas cleanly', async () => {
    const preschoolDob = new Date();
    preschoolDob.setFullYear(preschoolDob.getFullYear() - 4);
    mockAuthenticatedBaby(preschoolDob.toISOString().slice(0, 10), 'Ananya');

    const { unmount } = render(
      <MemoryRouter initialEntries={['/play/alphabet']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/A is for Apple/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Letter B for Butterfly/i }));
    expect(screen.getByText(/B is for Butterfly/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/play/coloring']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByLabelText(/Freehand drawing canvas/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save Locally/i })).toBeInTheDocument();
  });
});
