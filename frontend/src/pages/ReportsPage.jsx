import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Download,
  FileText,
  Filter,
  Printer,
  Scale,
  Syringe,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/useAuth';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import { downloadReportCsv, getComprehensiveReport } from '../services/reportService';
import { buildCsvContent, triggerBrowserDownload } from '../utils/csvExport';
import { formatLength, formatWeight } from '../utils/units';
import GrowthCharts from '../components/GrowthCharts';
import { PageTransition } from '../components/motion';
import {
  AlertBanner,
  EmptyState,
  LoadingCard,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../components/ui';

const REPORT_TYPES = [
  { value: 'comprehensive', label: 'Comprehensive Summary' },
  { value: 'overview', label: 'Baby Overview' },
  { value: 'growth', label: 'Growth History' },
  { value: 'vaccinations', label: 'Vaccination History' },
  { value: 'activities', label: 'Daily Activities' },
  { value: 'milestones', label: 'Developmental Milestones' },
  { value: 'health-records', label: 'Health Records' },
  { value: 'appointments', label: 'Doctor Appointments' },
];

export default function ReportsPage() {
  const { user } = useAuth();
  const { babies, selectedBaby, selectBaby, loadingBabies } = useBaby();
  const [reportType, setReportType] = useState('comprehensive');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedFilter, setAppliedFilter] = useState({ from: '', to: '' });

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const preferredUnits = report?.preferredUnits || user?.preferredUnits || 'METRIC';

  const loadReport = useCallback(async (babyId, filter) => {
    if (!babyId) return;
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filter.from) params.from = filter.from;
      if (filter.to) params.to = filter.to;
      const data = await getComprehensiveReport(babyId, params);
      setReport(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to generate baby report.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function sync() {
      if (!selectedBaby?.id) return;
      try {
        const params = {};
        if (appliedFilter.from) params.from = appliedFilter.from;
        if (appliedFilter.to) params.to = appliedFilter.to;
        const data = await getComprehensiveReport(selectedBaby.id, params);
        if (active) {
          setReport(data);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to generate baby report.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    if (selectedBaby?.id) {
      sync();
    }
    return () => {
      active = false;
    };
  }, [selectedBaby?.id, appliedFilter]);

  function handleApplyFilter(e) {
    e.preventDefault();
    if (fromDate && toDate && fromDate > toDate) {
      setError('Start date cannot be after end date.');
      return;
    }
    setError('');
    setAppliedFilter({ from: fromDate, to: toDate });
  }

  function handleResetFilter() {
    setFromDate('');
    setToDate('');
    setError('');
    setAppliedFilter({ from: '', to: '' });
  }

  async function handleExportCsv() {
    if (!selectedBaby?.id) return;
    setExporting(true);
    setError('');
    try {
      const params = { type: reportType };
      if (appliedFilter.from) params.from = appliedFilter.from;
      if (appliedFilter.to) params.to = appliedFilter.to;
      const blob = await downloadReportCsv(selectedBaby.id, params);
      triggerBrowserDownload(
        blob,
        `tiny-wings-${selectedBaby.name.toLowerCase().replace(/\s+/g, '-')}-${reportType}.csv`
      );
    } catch {
      // Fallback to client-side sanitized CSV from currently loaded report if offline/mocked
      if (report) {
        const csv = buildCsvContent(
          ['Section', 'Date', 'Title', 'Details'],
          (report.growth?.records || []).map((g) => [
            'Growth',
            g.measurementDate,
            'Measurement',
            `${g.weightKg} kg / ${g.heightCm} cm`,
          ])
        );
        triggerBrowserDownload(csv, `tiny-wings-${reportType}.csv`);
      } else {
        setError('Could not export CSV report.');
      }
    } finally {
      setExporting(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No baby profile selected"
        description="Add a baby profile first to generate growth, vaccination, activity, and comprehensive reports."
        action={
          <Link
            to="/babies"
            className="inline-flex rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700"
          >
            Go to Baby Profiles
          </Link>
        }
      />
    );
  }

  const showSection = (name) => reportType === 'comprehensive' || reportType === name;
  const vaxChartData = report?.vaccinations
    ? [
        { status: 'Completed', count: report.vaccinations.completedCount },
        { status: 'Scheduled', count: report.vaccinations.scheduledCount },
        { status: 'Overdue', count: report.vaccinations.overdueCount },
        { status: 'Cancelled', count: report.vaccinations.cancelledCount },
      ]
    : [];

  return (
    <PageTransition className="space-y-6">
      <div className="no-print space-y-6">
        <PageHeader
          title={`Reports & Analytics${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
          subtitle="Structured summaries of recorded measurements and care history. Use Print / Save as PDF or export sanitized CSV."
          action={
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!report || exporting}
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-ink hover:bg-sage-50 cursor-pointer"
              >
                <Download className="h-4 w-4 text-sage-600" />
                {exporting ? 'Exporting...' : 'Export CSV'}
              </button>
              <button
                type="button"
                disabled={!report}
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sage-700 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print / Save as PDF
              </button>
            </div>
          }
        />

        <AlertBanner type="error" message={error} />

        {/* Controls */}
        <form
          onSubmit={handleApplyFilter}
          className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
        >
          <div>
            <label htmlFor="rep-baby" className="block text-xs font-medium text-muted mb-1">
              Baby
            </label>
            <select
              id="rep-baby"
              value={selectedBaby?.id || ''}
              onChange={(e) => selectBaby(Number(e.target.value))}
              className="w-full rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs text-ink"
            >
              {babies.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rep-type" className="block text-xs font-medium text-muted mb-1">
              Report type
            </label>
            <select
              id="rep-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs text-ink"
            >
              {REPORT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rep-from" className="block text-xs font-medium text-muted mb-1">
              From date
            </label>
            <input
              id="rep-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs text-ink"
            />
          </div>

          <div>
            <label htmlFor="rep-to" className="block text-xs font-medium text-muted mb-1">
              To date
            </label>
            <input
              id="rep-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs text-ink"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-sage-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sage-700 cursor-pointer"
            >
              <Filter className="h-3.5 w-3.5" />
              Apply
            </button>
            {(fromDate || toDate || appliedFilter.from || appliedFilter.to) && (
              <button
                type="button"
                onClick={handleResetFilter}
                className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => loadReport(selectedBaby?.id, appliedFilter)}
              className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
            >
              Refresh
            </button>
          </div>
        </form>
      </div>

      {loading && !report ? (
        <LoadingCard message="Generating report..." />
      ) : report ? (
        <div className="space-y-6">
          {/* Report Header (Visible on screen & in print) */}
          <section className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-sage-700">
                  Tiny Wings 2.0 — Baby Care Report
                </p>
                <h2 className="mt-1 text-xl font-bold text-ink">
                  {report.baby?.name} ({report.baby?.ageSummary})
                </h2>
                <p className="text-xs text-muted mt-1">
                  Parent: {report.parentName} · Range:{' '}
                  {report.fromDate || report.baby?.dateOfBirth} to{' '}
                  {report.toDate || 'Present'} · Generated:{' '}
                  {new Date(report.generatedAt).toLocaleDateString()}
                </p>
              </div>
              <FileText className="h-8 w-8 text-sage-600 hidden sm:block" />
            </div>
            <p className="mt-3 text-xs text-muted border-t border-sage-100 pt-3">
              {report.disclaimer}
            </p>
          </section>

          {/* Overview KPIs */}
          {(showSection('overview') || reportType === 'comprehensive') && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Latest Weight"
                value={formatWeight(report.overview?.latestGrowth?.latestWeightKg, preferredUnits)}
                hint={`${report.overview?.growthRecordsInRange ?? 0} growth entries in range`}
                icon={Scale}
              />
              <StatCard
                label="Vaccinations Completed"
                value={`${report.overview?.vaccinationsCompleted ?? 0}/${
                  report.overview?.vaccinationsTotal ?? 0
                }`}
                hint={`${report.overview?.vaccinationsOverdue ?? 0} overdue`}
                icon={Syringe}
                toneClass="bg-peach-100 text-ink"
              />
              <StatCard
                label="Milestones Achieved"
                value={`${report.overview?.milestonesAchieved ?? 0}/${
                  report.overview?.milestonesTotal ?? 0
                }`}
                icon={Award}
                toneClass="bg-lavender-100 text-ink"
              />
              <StatCard
                label="Activities Logged"
                value={report.overview?.activitiesInRange ?? 0}
                hint={`${report.overview?.appointmentsInRange ?? 0} appointments · ${
                  report.overview?.healthRecordsInRange ?? 0
                } health entries`}
                icon={Activity}
              />
            </div>
          )}

          {/* Growth Section */}
          {showSection('growth') && (
            <section className="space-y-4">
              <h3 className="text-base font-semibold text-ink">Growth History</h3>
              <GrowthCharts records={report.growth?.records || []} preferredUnits={preferredUnits} />
              {(report.growth?.records || []).length > 0 && (
                <div className="rounded-2xl bg-white border border-sage-200/80 overflow-x-auto shadow-xs">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-sage-50/70 text-muted">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Date</th>
                        <th className="px-4 py-2.5 font-medium">Weight</th>
                        <th className="px-4 py-2.5 font-medium">Height</th>
                        <th className="px-4 py-2.5 font-medium">Head Circ.</th>
                        <th className="px-4 py-2.5 font-medium">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sage-100">
                      {report.growth.records.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-2.5 font-medium text-ink">{r.measurementDate}</td>
                          <td className="px-4 py-2.5">{formatWeight(r.weightKg, preferredUnits)}</td>
                          <td className="px-4 py-2.5">{formatLength(r.heightCm, preferredUnits)}</td>
                          <td className="px-4 py-2.5">
                            {formatLength(r.headCircumferenceCm, preferredUnits)}
                          </td>
                          <td className="px-4 py-2.5 text-muted">{r.notes || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Vaccinations Section */}
          {showSection('vaccinations') && (
            <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs space-y-4 min-w-0">
              <h3 className="text-base font-semibold text-ink">Vaccination Progress</h3>
              <div className="h-52 w-full min-w-0">
                <ResponsiveContainer width="100%" height={208}>
                  <BarChart data={vaxChartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8f4ec" />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#68766f' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#68766f' }} width={30} />
                    <Tooltip />
                    <Bar dataKey="count" name="Doses" fill="#416857" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {(report.vaccinations?.records || []).length > 0 && (
                <div className="divide-y divide-sage-100 text-xs sm:text-sm">
                  {report.vaccinations.records.map((v) => (
                    <div key={v.id} className="py-2 flex items-center justify-between gap-3">
                      <span className="font-medium text-ink">
                        {v.vaccineName} {v.doseLabel ? `(${v.doseLabel})` : ''}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-muted">{v.scheduledDate}</span>
                        <StatusBadge status={v.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Activities Section */}
          {showSection('activities') && (
            <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs space-y-3">
              <h3 className="text-base font-semibold text-ink">Daily Activity Totals</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-xl bg-sage-50/70 p-3">
                  <p className="text-muted">Total Sleep</p>
                  <p className="mt-1 text-base font-bold text-ink">
                    {Math.floor((report.activities?.totalSleepMinutes || 0) / 60)}h{' '}
                    {(report.activities?.totalSleepMinutes || 0) % 60}m
                  </p>
                </div>
                <div className="rounded-xl bg-sage-50/70 p-3">
                  <p className="text-muted">Feedings</p>
                  <p className="mt-1 text-base font-bold text-ink">
                    {report.activities?.feedingCount ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-sage-50/70 p-3">
                  <p className="text-muted">Diaper Changes</p>
                  <p className="mt-1 text-base font-bold text-ink">
                    {report.activities?.diaperCount ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-sage-50/70 p-3">
                  <p className="text-muted">Baths / Play</p>
                  <p className="mt-1 text-base font-bold text-ink">
                    {report.activities?.bathCount ?? 0} baths · {report.activities?.playMinutes ?? 0}m play
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Milestones Section */}
          {showSection('milestones') && (
            <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs space-y-3">
              <h3 className="text-base font-semibold text-ink">Developmental Milestones</h3>
              {(report.milestones?.records || []).length === 0 ? (
                <p className="text-xs text-muted">No milestones recorded in this range.</p>
              ) : (
                <div className="divide-y divide-sage-100 text-xs sm:text-sm">
                  {report.milestones.records.map((m) => (
                    <div key={m.id} className="py-2 flex items-center justify-between gap-3">
                      <span className="font-medium text-ink">{m.title}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-muted">{m.achievedDate || m.targetDate || '—'}</span>
                        <StatusBadge status={m.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Health Records Section */}
          {showSection('health-records') && (
            <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs space-y-3">
              <h3 className="text-base font-semibold text-ink">Health Records</h3>
              {(report.healthRecords || []).length === 0 ? (
                <p className="text-xs text-muted">No health records recorded in this range.</p>
              ) : (
                <div className="divide-y divide-sage-100 text-xs sm:text-sm">
                  {report.healthRecords.map((h) => (
                    <div key={h.id} className="py-2 flex items-center justify-between gap-3">
                      <span className="font-medium text-ink">
                        {h.title} ({h.category})
                      </span>
                      <span className="text-muted">{h.recordDate}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Appointments Section */}
          {showSection('appointments') && (
            <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs space-y-3">
              <h3 className="text-base font-semibold text-ink">Doctor Appointments</h3>
              {(report.appointments || []).length === 0 ? (
                <p className="text-xs text-muted">No appointments recorded in this range.</p>
              ) : (
                <div className="divide-y divide-sage-100 text-xs sm:text-sm">
                  {report.appointments.map((a) => (
                    <div key={a.id} className="py-2 flex items-center justify-between gap-3">
                      <span className="font-medium text-ink">
                        {a.doctorName} — {a.reason}
                      </span>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      ) : null}
    </PageTransition>
  );
}
