import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { sanitizeCsvCell } from '../utils/csvExport';
import api, { clearAccessToken, refreshAccessToken } from '../services/api';

vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => (
      <div style={{ width: 600, height: 220 }}>{children}</div>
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

describe('Phase 5C Reports & CSV Escaping', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('neutralizes formula injection characters in CSV cells', () => {
    expect(sanitizeCsvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(sanitizeCsvCell('+1-555')).toBe('"\'+1-555"');
    expect(sanitizeCsvCell('@cmd')).toBe('"\'@cmd"');
    expect(sanitizeCsvCell('Normal "text"')).toBe('"Normal ""text"""');
  });

  it('renders comprehensive report and triggers print and CSV export', async () => {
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

    api.get.mockImplementation((url) => {
      if (url === '/babies') return Promise.resolve({ data: { success: true, data: [BABY] } });
      if (url === '/babies/10/reports/comprehensive') {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              generatedAt: '2026-12-07T10:00:00Z',
              parentName: 'Kavya Rao',
              preferredUnits: 'METRIC',
              timezone: 'UTC',
              baby: BABY,
              overview: {
                latestGrowth: { latestWeightKg: 6.1 },
                growthRecordsInRange: 1,
                vaccinationsCompleted: 2,
                vaccinationsTotal: 3,
                vaccinationsOverdue: 0,
                milestonesAchieved: 1,
                milestonesTotal: 2,
                activitiesInRange: 5,
                healthRecordsInRange: 1,
                appointmentsInRange: 1,
              },
              growth: {
                records: [
                  {
                    id: 1,
                    measurementDate: '2026-12-01',
                    weightKg: 6.1,
                    heightCm: 61.0,
                    headCircumferenceCm: 39.2,
                  },
                ],
              },
              vaccinations: {
                completedCount: 2,
                scheduledCount: 1,
                overdueCount: 0,
                cancelledCount: 0,
                records: [],
              },
              activities: { totalSleepMinutes: 180, feedingCount: 3, diaperCount: 2, bathCount: 1, playMinutes: 30 },
              milestones: { records: [] },
              healthRecords: [],
              appointments: [],
              disclaimer: 'Informational summary only.',
            },
          },
        });
      }
      if (url === '/babies/10/reports/export/csv') {
        return Promise.resolve({ data: new Blob(['Section,Baby\n'], { type: 'text/csv' }) });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/reports']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect((await screen.findAllByText('6.10 kg')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', { name: /Ira \(6 months\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /print \/ save as pdf/i }));
    expect(printSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /export csv/i }));
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith(
        '/babies/10/reports/export/csv',
        expect.objectContaining({ responseType: 'blob' })
      );
    });

    createUrlSpy.mockRestore();
    revokeUrlSpy.mockRestore();
    printSpy.mockRestore();
  });
});
