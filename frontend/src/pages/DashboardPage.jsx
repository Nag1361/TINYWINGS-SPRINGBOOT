import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Award,
  Baby,
  Calendar,
  Heart,
  HeartPulse,
  Moon,
  Palette,
  Plus,
  Ruler,
  Scale,
  ShoppingBag,
  Syringe,
  TrendingUp,
  User,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useBaby } from '../context/useBaby';
import api, { extractApiError } from '../services/api';
import {
  formatLength,
  formatLengthDelta,
  formatWeight,
  formatWeightDelta,
} from '../utils/units';
import BabyAvatar from '../components/BabyAvatar';
import BabyForm from '../components/BabyForm';
import GrowthCharts from '../components/GrowthCharts';
import GrowthModal from '../components/GrowthModal';
import { BotanicalSprigSvg } from '../components/BrandMark';
import { HoverCard, PageTransition, StaggerGrid, StaggerItem } from '../components/motion';
import { SkeletonDashboard, StatusBadge } from '../components/ui';

function formatMinutes(minutes) {
  if (!minutes) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

function formatApptTime(iso, tz = 'UTC') {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone: tz || 'UTC',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(dt);
  } catch {
    return dt.toLocaleString();
  }
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { babies, selectedBaby, loadingBabies, createBaby } = useBaby();

  const [dashboard, setDashboard] = useState(null);
  const [recentMemories, setRecentMemories] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [growthModalOpen, setGrowthModalOpen] = useState(false);

  const preferredUnits = dashboard?.preferredUnits || user?.preferredUnits || 'METRIC';
  const timezone = dashboard?.timezone || user?.timezone || 'UTC';

  const loadDashboard = useCallback(async (babyId) => {
    if (!babyId) return;
    setLoadingDashboard(true);
    setDashboardError('');
    try {
      const [res, memRes] = await Promise.all([
        api.get(`/dashboard/${babyId}`),
        api.get(`/babies/${babyId}/memories`).catch(() => null),
      ]);
      setDashboard(res.data?.data || null);
      setRecentMemories(memRes?.data?.data?.slice(0, 3) || []);
    } catch (err) {
      setDashboardError(extractApiError(err, 'Could not load dashboard summary.'));
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function syncDashboard() {
      if (!selectedBaby?.id) return;
      setLoadingDashboard(true);
      try {
        const [res, memRes] = await Promise.all([
          api.get(`/dashboard/${selectedBaby.id}`),
          api.get(`/babies/${selectedBaby.id}/memories`).catch(() => null),
        ]);
        if (active) {
          setDashboard(res.data?.data || null);
          setRecentMemories(memRes?.data?.data?.slice(0, 3) || []);
          setDashboardError('');
        }
      } catch (err) {
        if (active) {
          setDashboardError(extractApiError(err, 'Could not load dashboard summary.'));
        }
      } finally {
        if (active) {
          setLoadingDashboard(false);
        }
      }
    }
    if (selectedBaby?.id) {
      syncDashboard();
    }
    return () => {
      active = false;
    };
  }, [selectedBaby?.id]);

  async function handleQuickGrowthSave(payload) {
    if (!selectedBaby?.id) return;
    await api.post(`/babies/${selectedBaby.id}/growth`, payload);
    await loadDashboard(selectedBaby.id);
  }

  const activeBaby = dashboard?.baby || selectedBaby;
  const growthSummary = dashboard?.growthSummary;
  const recentRecords = dashboard?.recentGrowthRecords || [];
  const growthTrend = dashboard?.growthTrend || [];
  const vaxSummary = dashboard?.vaccinationSummary;
  const milestoneSummary = dashboard?.milestoneSummary;
  const activitySummary = dashboard?.activitySummary;
  const upcomingAppointments = dashboard?.upcomingAppointments || [];
  const recentHealthRecords = dashboard?.recentHealthRecords || [];

  return (
    <PageTransition className="space-y-6">
      {/* Welcome Banner & Quick Actions */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-sage-50/90 border border-sage-200/80 p-6 sm:p-8 shadow-xs">
        <BotanicalSprigSvg className="hidden md:block absolute -right-6 -top-8 w-36 h-36 opacity-50 pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-600">
              Parent Dashboard
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-ink">
              Welcome back, {dashboard?.parentName || user?.fullName || 'Parent'}
            </h1>
            <p className="mt-1.5 text-sm text-muted max-w-2xl">
              {activeBaby
                ? `Viewing real-time health, growth, and daily care summaries for ${activeBaby.name}.`
                : 'Add your baby profile to unlock personalized growth charts and care tracking.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {activeBaby && (
              <>
                <button
                  type="button"
                  onClick={() => setGrowthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sage-700 hover:-translate-y-0.5 transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Log Growth
                </button>
                <Link
                  to="/activities"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-sage-50 transition-colors"
                >
                  <Activity className="h-4 w-4 text-sage-600" />
                  Log Activity
                </Link>
                <Link
                  to="/vaccinations"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-sage-50 transition-colors"
                >
                  <Syringe className="h-4 w-4 text-sage-600" />
                  Vaccinations
                </Link>
              </>
            )}
            <Link
              to="/babies"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-sage-50 transition-colors"
            >
              <Baby className="h-4 w-4" />
              Babies
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-sage-50 transition-colors"
            >
              <User className="h-4 w-4" />
              Profile
            </Link>
          </div>
        </div>
      </section>

      {dashboardError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {dashboardError}
        </div>
      )}

      {/* First-Time Onboarding */}
      {!loadingBabies && babies.length === 0 && (
        <section className="rounded-3xl bg-white border border-sage-200/80 p-6 sm:p-8 shadow-xs">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-peach-100 px-3 py-1 text-xs font-medium text-ink">
              <Plus className="h-3.5 w-3.5" />
              First-time Onboarding
            </span>
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink">
              Create your first baby profile
            </h2>
            <p className="mt-1.5 text-sm text-muted mb-5">
              Add your baby&apos;s name and birth details to activate personalized tracking.
            </p>
            <BabyForm onSubmit={createBaby} submitLabel="Create Baby Profile" />
          </div>
        </section>
      )}

      {/* Skeleton State */}
      {activeBaby && loadingDashboard && !dashboard && <SkeletonDashboard />}

      {/* Active Baby Summary & Latest Metrics */}
      {activeBaby && (!loadingDashboard || dashboard) && (
        <>
          <StaggerGrid className="grid gap-4 lg:grid-cols-4">
            <StaggerItem className="lg:col-span-2">
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs hover:border-sage-300 transition-colors flex flex-col justify-between">
                  <div className="flex items-center gap-4">
                    <BabyAvatar baby={activeBaby} sizeClass="h-16 w-16" textSizeClass="text-xl" />
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sage-600">
                        Selected Baby
                      </span>
                      <h2 className="font-display text-2xl font-semibold text-ink truncate">
                        {activeBaby.name}
                      </h2>
                      <p className="text-sm text-muted">
                        {activeBaby.ageSummary} · Born {activeBaby.dateOfBirth}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-sage-100 flex items-center justify-between text-xs text-muted">
                    <span>Blood Group: {activeBaby.bloodGroup || 'Not set'}</span>
                    <Link to="/growth" className="font-semibold text-sage-600 hover:text-sage-700">
                      Full Growth View →
                    </Link>
                  </div>
                </section>
              </HoverCard>
            </StaggerItem>

            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs hover:border-sage-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted">Latest Weight</span>
                    <span className="h-9 w-9 rounded-xl bg-sage-100 text-sage-700 flex items-center justify-center">
                      <Scale className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-ink tabular-nums">
                    {formatWeight(growthSummary?.latestWeightKg, preferredUnits)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatWeightDelta(growthSummary?.weightChangeKg, preferredUnits)
                      ? `${formatWeightDelta(growthSummary.weightChangeKg, preferredUnits)} vs previous`
                      : growthSummary?.latestMeasurementDate
                        ? `Recorded ${growthSummary.latestMeasurementDate}`
                        : 'No measurements logged yet'}
                  </p>
                </section>
              </HoverCard>
            </StaggerItem>

            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs hover:border-sage-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted">Latest Height / Length</span>
                    <span className="h-9 w-9 rounded-xl bg-peach-100 text-ink flex items-center justify-center">
                      <Ruler className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-ink tabular-nums">
                    {formatLength(growthSummary?.latestHeightCm, preferredUnits)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatLengthDelta(growthSummary?.heightChangeCm, preferredUnits)
                      ? `${formatLengthDelta(growthSummary.heightChangeCm, preferredUnits)} vs previous`
                      : growthSummary?.latestMeasurementDate
                        ? `Recorded ${growthSummary.latestMeasurementDate}`
                        : 'No measurements logged yet'}
                  </p>
                </section>
              </HoverCard>
            </StaggerItem>
          </StaggerGrid>

          {/* Today's Activities & Care Overview Cards */}
          <StaggerGrid className="grid gap-4 md:grid-cols-3" delay={0.08}>
            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs space-y-3 hover:border-sage-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink">Today&apos;s Activities</h2>
                    <Link to="/activities" className="text-xs font-semibold text-sage-600 hover:text-sage-700">
                      Open →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-sage-50/80 border border-sage-100 p-3">
                      <div className="flex items-center gap-1.5 text-muted">
                        <Moon className="h-3.5 w-3.5 text-sage-600" />
                        <span>Sleep Today</span>
                      </div>
                      <p className="mt-1 text-base font-bold text-ink tabular-nums">
                        {formatMinutes(activitySummary?.totalSleepMinutes)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-peach-100/50 border border-peach-100 p-3">
                      <div className="flex items-center gap-1.5 text-muted">
                        <Utensils className="h-3.5 w-3.5 text-ink" />
                        <span>Feedings Today</span>
                      </div>
                      <p className="mt-1 text-base font-bold text-ink tabular-nums">
                        {activitySummary?.feedingCount ?? 0}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted">
                    {activitySummary?.recentActivities?.length
                      ? `Latest: ${activitySummary.recentActivities[0].activityType.toLowerCase()} · ${formatApptTime(
                          activitySummary.recentActivities[0].startTime,
                          timezone
                        )}`
                      : 'No activities logged today yet.'}
                  </p>
                </section>
              </HoverCard>
            </StaggerItem>

            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs space-y-3 hover:border-sage-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink">Vaccinations</h2>
                    <Link
                      to="/vaccinations"
                      className="text-xs font-semibold text-sage-600 hover:text-sage-700"
                    >
                      Open →
                    </Link>
                  </div>
                  {(vaxSummary?.overdueCount ?? 0) > 0 && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 flex items-center gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>{vaxSummary.overdueCount} overdue dose(s)</span>
                    </div>
                  )}
                  <div className="space-y-1.5 text-xs">
                    {vaxSummary?.upcomingDoses?.length ? (
                      vaxSummary.upcomingDoses.slice(0, 2).map((v) => (
                        <div key={v.id} className="flex items-center justify-between gap-2">
                          <span className="font-medium text-ink truncate">
                            {v.vaccineName} {v.doseLabel ? `(${v.doseLabel})` : ''}
                          </span>
                          <span className="text-muted shrink-0 tabular-nums">{v.scheduledDate}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted">No upcoming vaccinations scheduled.</p>
                    )}
                  </div>
                </section>
              </HoverCard>
            </StaggerItem>

            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs space-y-3 hover:border-sage-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink">Upcoming Appointments</h2>
                    <Link
                      to="/appointments"
                      className="text-xs font-semibold text-sage-600 hover:text-sage-700"
                    >
                      Open →
                    </Link>
                  </div>
                  {upcomingAppointments.length > 0 ? (
                    <div className="space-y-2 text-xs">
                      {upcomingAppointments.slice(0, 2).map((a) => (
                        <div key={a.id} className="rounded-xl bg-sage-50/75 border border-sage-100 p-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-ink truncate">{a.doctorName}</span>
                            <StatusBadge status={a.status} />
                          </div>
                          <p className="text-muted mt-0.5 truncate">
                            {a.reason} · {formatApptTime(a.appointmentTime, timezone)}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      No upcoming doctor visits scheduled.
                    </p>
                  )}
                </section>
              </HoverCard>
            </StaggerItem>
          </StaggerGrid>

          {/* Growth Trends */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-sage-600" />
                <h2 className="font-display text-lg font-semibold text-ink">Growth Trends</h2>
              </div>
              <Link to="/growth" className="text-xs font-semibold text-sage-600 hover:text-sage-700">
                Manage Measurements →
              </Link>
            </div>
            <GrowthCharts records={growthTrend} preferredUnits={preferredUnits} />
          </section>

          {/* Milestones, Health Records, and Recent Growth Measurements */}
          <StaggerGrid className="grid gap-4 lg:grid-cols-3" delay={0.12}>
            <StaggerItem>
              <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-sage-600" />
                    <h2 className="text-sm font-semibold text-ink">Recent Milestones</h2>
                  </div>
                  <Link to="/milestones" className="text-xs font-semibold text-sage-600 hover:text-sage-700">
                    All ({milestoneSummary?.achievedCount ?? 0}) →
                  </Link>
                </div>
                {milestoneSummary?.recentAchieved?.length ? (
                  <ul className="space-y-2 text-xs">
                    {milestoneSummary.recentAchieved.slice(0, 4).map((m) => (
                      <li key={m.id} className="flex items-center justify-between gap-2">
                        <span className="font-medium text-ink truncate">{m.title}</span>
                        <span className="text-muted shrink-0 tabular-nums">{m.achievedDate}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted">No achieved milestones logged yet.</p>
                )}
              </section>
            </StaggerItem>

            <StaggerItem>
              <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HeartPulse className="h-4 w-4 text-sage-600" />
                    <h2 className="text-sm font-semibold text-ink">Recent Health Records</h2>
                  </div>
                  <Link
                    to="/health-records"
                    className="text-xs font-semibold text-sage-600 hover:text-sage-700"
                  >
                    All ({dashboard?.totalHealthRecords ?? 0}) →
                  </Link>
                </div>
                {recentHealthRecords.length ? (
                  <ul className="space-y-2 text-xs">
                    {recentHealthRecords.slice(0, 4).map((hr) => (
                      <li key={hr.id} className="flex items-center justify-between gap-2">
                        <span className="font-medium text-ink truncate">{hr.title}</span>
                        <span className="text-muted shrink-0 tabular-nums">{hr.recordDate}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted">No health records logged yet.</p>
                )}
              </section>
            </StaggerItem>

            <StaggerItem>
              <section className="h-full rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-ink">Recent Growth Entries</h2>
                  <span className="text-xs text-muted tabular-nums">
                    {growthSummary?.totalRecords || 0} total
                  </span>
                </div>
                {recentRecords.length === 0 ? (
                  <p className="text-xs text-muted">No measurements logged yet.</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {recentRecords.slice(0, 4).map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2">
                        <span className="text-muted tabular-nums">{item.measurementDate}</span>
                        <span className="font-semibold text-ink tabular-nums">
                          {formatWeight(item.weightKg, preferredUnits)} ·{' '}
                          {formatLength(item.heightCm, preferredUnits)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </StaggerItem>
          </StaggerGrid>

          {/* Memory Highlights, Wings Play & Wings Store */}
          <StaggerGrid className="grid gap-4 lg:grid-cols-3" delay={0.16}>
            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-[#FFFCF7] border border-sage-200/80 p-5 shadow-xs space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Heart className="h-4 w-4 text-[#C88F78]" />
                        <h2 className="text-sm font-semibold text-ink">Memory Highlights</h2>
                      </div>
                      <Link to="/memories" className="text-xs font-semibold text-sage-600 hover:text-sage-700">
                        Open Gallery →
                      </Link>
                    </div>
                    {recentMemories.length > 0 ? (
                      <ul className="space-y-2 text-xs">
                        {recentMemories.map((m) => (
                          <li key={m.id} className="flex items-center justify-between gap-2">
                            <span className="font-medium text-ink truncate">{m.title}</span>
                            <span className="text-muted shrink-0 tabular-nums">{m.memoryDate}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-muted leading-relaxed">
                        Save private keepsake photos and little milestone notes in {activeBaby.name}&apos;s keepsake album.
                      </p>
                    )}
                  </div>
                </section>
              </HoverCard>
            </StaggerItem>

            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-gradient-to-br from-[#F8F3EA] to-[#E1DDEB]/45 border border-sage-200/80 p-5 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Palette className="h-4 w-4 text-[#343B59]" />
                      <h2 className="text-sm font-semibold text-ink">Wings Play</h2>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">
                      Age-aware calm play and sensory guidance tailored from {activeBaby.name}&apos;s birth date, with parent timers.
                    </p>
                  </div>
                  <Link
                    to="/play"
                    className="inline-flex items-center justify-center rounded-xl bg-[#343B59] px-3.5 py-2 text-xs font-semibold text-[#FFFCF7] hover:opacity-90 transition-opacity"
                  >
                    Open Play Sanctuary →
                  </Link>
                </section>
              </HoverCard>
            </StaggerItem>

            <StaggerItem>
              <HoverCard className="h-full">
                <section className="h-full rounded-2xl bg-gradient-to-br from-[#F8F3EA] to-sage-100/50 border border-sage-200/80 p-5 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="h-4 w-4 text-sage-700" />
                      <h2 className="text-sm font-semibold text-ink">Wings Store</h2>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">
                      Save baby essentials to a private wishlist and compare them on retailer sites.
                    </p>
                  </div>
                  <Link
                    to="/store"
                    className="inline-flex items-center justify-center rounded-xl border border-sage-300 bg-[#FFFCF7] px-3.5 py-2 text-xs font-semibold text-ink hover:bg-sage-50 transition-colors"
                  >
                    Explore Curated Store →
                  </Link>
                </section>
              </HoverCard>
            </StaggerItem>
          </StaggerGrid>
        </>
      )}

      <GrowthModal
        key={`dash-growth-${growthModalOpen}`}
        isOpen={growthModalOpen}
        baby={activeBaby}
        onClose={() => setGrowthModalOpen(false)}
        onSave={handleQuickGrowthSave}
      />
    </PageTransition>
  );
}
