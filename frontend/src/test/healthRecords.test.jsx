import { fireEvent, render, screen } from '@testing-library/react';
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

function renderAtHealthRecords() {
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
    <MemoryRouter initialEntries={['/health-records']}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 4D Health Records Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('displays medical disclaimer, lists records, and opens record details modal', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [BABY] } });
      if (url === '/babies/10/health-records') {
        return Promise.resolve({
          data: {
            success: true,
            data: [
              {
                id: 12,
                babyId: 10,
                category: 'MEDICATION',
                title: 'Vitamin D3 Drops',
                recordDate: '2026-11-15',
                provider: 'Dr. Nair',
                medicationName: 'Cholecalciferol',
                clinicianInstructions: '400 IU once daily per pediatrician',
                status: 'ACTIVE',
                description: 'Daily supplement',
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    renderAtHealthRecords();

    expect(await screen.findByText(/does not generate diagnoses/i)).toBeInTheDocument();
    expect(await screen.findByText('Vitamin D3 Drops')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /details/i }));
    expect(await screen.findByText('400 IU once daily per pediatrician')).toBeInTheDocument();
  });
});
