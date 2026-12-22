import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Filter, Plus, Ruler, Scale, Trash2, CircleDot } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useBaby } from '../context/useBaby';
import api, { extractApiError } from '../services/api';
import {
  formatLength,
  formatLengthDelta,
  formatWeight,
  formatWeightDelta,
} from '../utils/units';
import GrowthCharts from '../components/GrowthCharts';
import GrowthModal from '../components/GrowthModal';
import { PageTransition } from '../components/motion';
import { LoadingCard, PageHeader } from '../components/ui';

export default function GrowthPage() {
  const { user } = useAuth();
  const { babies, selectedBaby, loadingBabies } = useBaby();
  const preferredUnits = user?.preferredUnits || 'METRIC';

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedFilter, setAppliedFilter] = useState({ from: '', to: '' });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [busyRecordId, setBusyRecordId] = useState(null);

  const loadGrowthData = useCallback(async (babyId, filter) => {
    if (!babyId) return;
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filter.from) params.from = filter.from;
      if (filter.to) params.to = filter.to;

      const [historyRes, summaryRes] = await Promise.all([
        api.get(`/babies/${babyId}/growth`, { params }),
        api.get(`/babies/${babyId}/growth/summary`),
      ]);
      setRecords(historyRes.data?.data || []);
      setSummary(summaryRes.data?.data || null);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load growth tracking data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function syncGrowth() {
      if (!selectedBaby?.id) return;
      try {
        const params = {};
        if (appliedFilter.from) params.from = appliedFilter.from;
        if (appliedFilter.to) params.to = appliedFilter.to;

        const [historyRes, summaryRes] = await Promise.all([
          api.get(`/babies/${selectedBaby.id}/growth`, { params }),
          api.get(`/babies/${selectedBaby.id}/growth/summary`),
        ]);
        if (active) {
          setRecords(historyRes.data?.data || []);
          setSummary(summaryRes.data?.data || null);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load growth tracking data.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    if (selectedBaby?.id) {
      syncGrowth();
    }
    return () => {
      active = false;
    };
  }, [selectedBaby?.id, appliedFilter]);

  function handleApplyFilter(e) {
    e.preventDefault();
    setStatusMessage('');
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

  async function handleSaveMeasurement(payload, recordId) {
    if (!selectedBaby?.id) return;
    if (recordId) {
      await api.put(`/babies/${selectedBaby.id}/growth/${recordId}`, payload);
      setStatusMessage('Growth measurement updated.');
    } else {
      await api.post(`/babies/${selectedBaby.id}/growth`, payload);
      setStatusMessage('Growth measurement added.');
    }
    await loadGrowthData(selectedBaby.id, appliedFilter);
  }

  async function handleDelete(record) {
    if (!selectedBaby?.id) return;
    if (!window.confirm(`Delete measurement from ${record.measurementDate}?`)) {
      return;
    }
    setBusyRecordId(record.id);
    setError('');
    setStatusMessage('');
    try {
      await api.delete(`/babies/${selectedBaby.id}/growth/${record.id}`);
      setStatusMessage('Growth measurement deleted.');
      await loadGrowthData(selectedBaby.id, appliedFilter);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete growth measurement.'));
    } finally {
      setBusyRecordId(null);
    }
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-sage-200/80 p-8 shadow-xs">
        <h1 className="text-2xl font-bold text-ink">Growth Tracking</h1>
        <p className="mt-2 text-sm text-muted">
          Add a baby profile first to start recording weight, height, and head circumference.
        </p>
        <Link
          to="/babies"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700"
        >
          Go to Baby Profiles
        </Link>
      </div>
    );
  }

  const weightDelta = formatWeightDelta(summary?.weightChangeKg, preferredUnits);
  const heightDelta = formatLengthDelta(summary?.heightChangeCm, preferredUnits);
  const headDelta = formatLengthDelta(summary?.headCircumferenceChangeCm, preferredUnits);

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        eyebrow="Growth & Metrics"
        title={`Growth Tracking${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
        subtitle="Monitor recorded weight, height, and head circumference over time. Consult your pediatrician for clinical interpretation."
        action={
          <button
            type="button"
            disabled={!selectedBaby}
            onClick={() => {
              setEditingRecord(null);
              setStatusMessage('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Log Measurement
          </button>
        }
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-sage-200 bg-sage-50 px-4 py-3 text-sm text-sage-700"
        >
          {statusMessage}
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Latest Weight</span>
            <span className="h-8 w-8 rounded-xl bg-sage-100 text-sage-700 flex items-center justify-center">
              <Scale className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">
            {formatWeight(summary?.latestWeightKg, preferredUnits)}
          </p>
          <p className="mt-1 text-xs text-muted">
            {weightDelta
              ? `${weightDelta} vs previous measurement`
              : summary?.latestMeasurementDate
                ? `Recorded ${summary.latestMeasurementDate}`
                : 'No measurements yet'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Latest Height / Length</span>
            <span className="h-8 w-8 rounded-xl bg-peach-100 text-ink flex items-center justify-center">
              <Ruler className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">
            {formatLength(summary?.latestHeightCm, preferredUnits)}
          </p>
          <p className="mt-1 text-xs text-muted">
            {heightDelta
              ? `${heightDelta} vs previous measurement`
              : summary?.latestMeasurementDate
                ? `Recorded ${summary.latestMeasurementDate}`
                : 'No measurements yet'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Head Circumference</span>
            <span className="h-8 w-8 rounded-xl bg-lavender-100 text-ink flex items-center justify-center">
              <CircleDot className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">
            {formatLength(summary?.latestHeadCircumferenceCm, preferredUnits)}
          </p>
          <p className="mt-1 text-xs text-muted">
            {headDelta
              ? `${headDelta} vs previous reading`
              : summary?.latestHeadCircumferenceDate
                ? `Recorded ${summary.latestHeadCircumferenceDate}`
                : 'Optional measurement'}
          </p>
        </div>
      </div>

      {/* Date-Range Filter */}
      <form
        onSubmit={handleApplyFilter}
        className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-wrap items-end gap-3"
      >
        <div>
          <label htmlFor="filter-from" className="block text-xs font-medium text-muted mb-1">
            From date
          </label>
          <input
            id="filter-from"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="filter-to" className="block text-xs font-medium text-muted mb-1">
            To date
          </label>
          <input
            id="filter-to"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sage-700 cursor-pointer"
        >
          <Filter className="h-3.5 w-3.5" />
          Apply Filter
        </button>
        {(appliedFilter.from || appliedFilter.to || fromDate || toDate) && (
          <button
            type="button"
            onClick={handleResetFilter}
            className="rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
          >
            Reset
          </button>
        )}
      </form>

      {/* Interactive Recharts Trends */}
      <GrowthCharts records={records} preferredUnits={preferredUnits} />

      {/* Measurement History Table */}
      <section className="rounded-2xl bg-white border border-sage-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-sage-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">Measurement History</h2>
          <span className="text-xs text-muted">{records.length} recorded</span>
        </div>

        {loading ? (
          <div className="p-4">
            <LoadingCard message="Loading growth measurements..." />
          </div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-ink">No growth measurements in this range</p>
            <p className="mt-1 text-xs text-muted">
              Click &ldquo;Log Measurement&rdquo; to add {selectedBaby?.name || 'your baby'}&apos;s
              first measurement.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-sage-50/70 text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Weight</th>
                  <th className="px-5 py-3 font-medium">Height</th>
                  <th className="px-5 py-3 font-medium">Head Circ.</th>
                  <th className="px-5 py-3 font-medium">Notes</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100">
                {[...records].reverse().map((record) => (
                  <tr key={record.id} className="hover:bg-sage-50/40">
                    <td className="px-5 py-3.5 font-medium text-ink whitespace-nowrap">
                      {record.measurementDate}
                    </td>
                    <td className="px-5 py-3.5 text-ink whitespace-nowrap">
                      {formatWeight(record.weightKg, preferredUnits)}
                    </td>
                    <td className="px-5 py-3.5 text-ink whitespace-nowrap">
                      {formatLength(record.heightCm, preferredUnits)}
                    </td>
                    <td className="px-5 py-3.5 text-muted whitespace-nowrap">
                      {formatLength(record.headCircumferenceCm, preferredUnits)}
                    </td>
                    <td className="px-5 py-3.5 text-muted max-w-xs truncate">
                      {record.notes || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRecord(record);
                            setStatusMessage('');
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-sage-200 px-2.5 py-1 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyRecordId === record.id}
                          onClick={() => handleDelete(record)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <GrowthModal
        key={editingRecord ? `edit-${editingRecord.id}` : `new-${modalOpen}`}
        isOpen={modalOpen}
        baby={selectedBaby}
        initialRecord={editingRecord}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveMeasurement}
      />
    </PageTransition>
  );
}
