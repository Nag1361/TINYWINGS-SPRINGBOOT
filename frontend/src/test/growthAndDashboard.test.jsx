import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import api, { clearAccessToken, refreshAccessToken } from '../services/api';

vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => (
      <div style={{ width: 600, height: 256 }}>{children}</div>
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
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
    refreshAccessToken: vi.fn(),
  };
});

const BABIES = [
  {
    id: 10,
    parentId: 1,
    name: 'Ira',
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
    dateOfBirth: '2025-02-01',
    ageMonths: 22,
    ageSummary: '1 year 10 months',
    sex: 'MALE',
    birthWeightKg: 3.4,
    birthHeightCm: 51,
    bloodGroup: 'A+',
    hasPhoto: false,
    photoUrl: null,
    notes: null,
  },
];

function renderAuthenticatedAt(route) {
  refreshAccessToken.mockResolvedValueOnce({
    accessToken: 'jwt-parent',
    user: {
      userId: 1,
      parentId: 1,
      email: 'kavya@example.com',
      fullName: 'Kavya Rao',
      role: 'PARENT',
      preferredUnits: 'METRIC',
      timezone: 'Asia/Kolkata',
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

describe('Phase 3 Growth Tracking & Personalized Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('renders personalized dashboard, supports baby switching, and updates after quick growth log', async () => {
    let iraUpdated = false;
    api.get.mockImplementation((url) => {
      if (url === '/babies') {
        return Promise.resolve({ data: { success: true, data: BABIES } });
      }
      if (url === '/dashboard/10') {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              parentName: 'Kavya Rao',
              preferredUnits: 'METRIC',
              timezone: 'Asia/Kolkata',
              baby: BABIES[0],
              growthSummary: {
                babyId: 10,
                totalRecords: iraUpdated ? 2 : 1,
                latestWeightKg: iraUpdated ? 6.15 : 5.8,
                latestHeightCm: iraUpdated ? 61.2 : 60.0,
                latestHeadCircumferenceCm: 39.2,
                latestHeadCircumferenceDate: '2026-11-01',
                weightChangeKg: iraUpdated ? 0.35 : null,
                heightChangeCm: iraUpdated ? 1.2 : null,
                latestMeasurementDate: iraUpdated ? '2026-12-01' : '2026-11-01',
              },
              recentGrowthRecords: [
                {
                  id: 1,
                  babyId: 10,
                  measurementDate: iraUpdated ? '2026-12-01' : '2026-11-01',
                  weightKg: iraUpdated ? 6.15 : 5.8,
                  heightCm: iraUpdated ? 61.2 : 60.0,
                  headCircumferenceCm: 39.2,
                  notes: 'Clinic visit',
                },
              ],
              growthTrend: [
                {
                  id: 1,
                  babyId: 10,
                  measurementDate: '2026-11-01',
                  weightKg: 5.8,
                  heightCm: 60.0,
                  headCircumferenceCm: 39.2,
                },
              ],
              modules: {
                growth: { available: true, status: 'AVAILABLE', label: 'Growth Tracking' },
                vaccinations: { available: true, status: 'AVAILABLE', label: 'Vaccinations' },
              },
              vaccinationSummary: {
                totalCount: 2,
                completedCount: 1,
                upcomingCount: 1,
                overdueCount: 1,
                upcomingDoses: [
                  { id: 1, vaccineName: 'DTaP', doseLabel: 'Dose 2', scheduledDate: '2026-12-20' },
                ],
                overdueDoses: [],
              },
              milestoneSummary: {
                totalCount: 1,
                achievedCount: 1,
                recentAchieved: [
                  { id: 2, title: 'First smile', achievedDate: '2026-08-01' },
                ],
              },
              activitySummary: {
                totalToday: 2,
                totalSleepMinutes: 90,
                feedingCount: 2,
                diaperCount: 1,
                recentActivities: [],
              },
              upcomingAppointments: [
                {
                  id: 3,
                  doctorName: 'Dr. Nair',
                  reason: 'Wellness visit',
                  appointmentTime: '2026-12-25T10:00:00Z',
                  status: 'SCHEDULED',
                },
              ],
              recentHealthRecords: [
                { id: 4, title: 'Vitamin D3', recordDate: '2026-11-15' },
              ],
              totalHealthRecords: 1,
            },
          },
        });
      }
      if (url === '/dashboard/11') {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              parentName: 'Kavya Rao',
              preferredUnits: 'METRIC',
              timezone: 'Asia/Kolkata',
              baby: BABIES[1],
              growthSummary: {
                babyId: 11,
                totalRecords: 1,
                latestWeightKg: 11.4,
                latestHeightCm: 84.5,
                latestMeasurementDate: '2026-11-15',
              },
              recentGrowthRecords: [],
              growthTrend: [],
              modules: {
                vaccinations: { available: false, status: 'UPCOMING_PHASE', label: 'Vaccinations' },
              },
            },
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.post.mockImplementation((url) => {
      if (url === '/babies/10/growth') {
        iraUpdated = true;
        return Promise.resolve({
          data: {
            success: true,
            data: {
              id: 2,
              babyId: 10,
              measurementDate: '2026-12-01',
              weightKg: 6.15,
              heightCm: 61.2,
              headCircumferenceCm: 39.5,
            },
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: {} } });
    });

    renderAuthenticatedAt('/dashboard');

    expect(await screen.findByRole('heading', { name: /welcome back, kavya rao/i })).toBeInTheDocument();
    expect((await screen.findAllByText('5.80 kg')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('60.0 cm').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/1 overdue dose/i)).toBeInTheDocument();
    expect(screen.getByText('First smile')).toBeInTheDocument();
    expect(screen.getByText('Dr. Nair')).toBeInTheDocument();
    expect(screen.getByText('Vitamin D3')).toBeInTheDocument();
    expect(screen.getByText('1h 30m')).toBeInTheDocument();

    // Quick-log growth measurement updates dashboard data
    fireEvent.click(screen.getByRole('button', { name: /log growth/i }));
    fireEvent.change(screen.getByLabelText(/measurement date/i), { target: { value: '2026-12-01' } });
    fireEvent.change(screen.getByLabelText(/weight \(kg\)/i), { target: { value: '6.15' } });
    fireEvent.change(screen.getByLabelText(/height \/ length \(cm\)/i), { target: { value: '61.2' } });
    fireEvent.click(screen.getByRole('button', { name: /save measurement/i }));

    expect((await screen.findAllByText('6.15 kg')).length).toBeGreaterThanOrEqual(1);

    // Switch baby in topbar switcher
    const switcher = screen.getByLabelText(/active child/i);
    fireEvent.change(switcher, { target: { value: '11' } });
    expect(await screen.findByText('11.40 kg')).toBeInTheDocument();
    expect(screen.getByText('84.5 cm')).toBeInTheDocument();
  });

  it('supports growth history filtering, editing, and API error display on /growth', async () => {
    api.get.mockImplementation((url, config) => {
      if (url === '/babies') {
        return Promise.resolve({ data: { success: true, data: [BABIES[0]] } });
      }
      if (url === '/babies/10/growth/summary') {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              babyId: 10,
              totalRecords: 2,
              latestWeightKg: 5.9,
              latestHeightCm: 60.5,
              latestHeadCircumferenceCm: 39.1,
              latestHeadCircumferenceDate: '2026-11-20',
              weightChangeKg: 0.9,
              heightChangeCm: 3.5,
              headCircumferenceChangeCm: 1.1,
              latestMeasurementDate: '2026-11-20',
            },
          },
        });
      }
      if (url === '/babies/10/growth') {
        const from = config?.params?.from;
        const rows = [
          {
            id: 1,
            babyId: 10,
            measurementDate: '2026-10-01',
            weightKg: 5.0,
            heightCm: 57.0,
            headCircumferenceCm: 38.0,
            notes: 'October visit',
          },
          {
            id: 2,
            babyId: 10,
            measurementDate: '2026-11-20',
            weightKg: 5.9,
            heightCm: 60.5,
            headCircumferenceCm: 39.1,
            notes: 'November visit',
          },
        ];
        return Promise.resolve({
          data: {
            success: true,
            data: from ? rows.filter((r) => r.measurementDate >= from) : rows,
          },
        });
      }
      return Promise.resolve({ data: { success: true, data: [] } });
    });

    api.delete.mockRejectedValueOnce({
      response: { data: { message: 'Could not delete measurement on server' } },
    });

    renderAuthenticatedAt('/growth');

    expect((await screen.findAllByText('5.90 kg')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('October visit')).toBeInTheDocument();
    expect(screen.getByText('November visit')).toBeInTheDocument();

    // Filter by date range
    fireEvent.change(screen.getByLabelText(/from date/i), { target: { value: '2026-11-01' } });
    fireEvent.click(screen.getByRole('button', { name: /apply filter/i }));

    await waitFor(() => {
      expect(screen.queryByText('October visit')).not.toBeInTheDocument();
    });
    expect(screen.getByText('November visit')).toBeInTheDocument();

    // Delete failure surfaces API error message cleanly
    vi.spyOn(window, 'confirm').mockReturnValueOnce(true);
    fireEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not delete measurement on server'
    );
  });
});
