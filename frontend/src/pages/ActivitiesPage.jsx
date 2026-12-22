import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Baby,
  Bath,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Edit3,
  Gamepad2,
  Moon,
  Plus,
  Trash2,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/useAuth';
import { useBaby } from '../context/useBaby';
import { PageTransition } from '../components/motion';
import { extractApiError } from '../services/api';
import {
  createActivity,
  deleteActivity,
  getActivitySummary,
  listActivities,
  updateActivity,
} from '../services/activityService';
import {
  AlertBanner,
  ConfirmDialog,
  EmptyState,
  LoadingCard,
  ModalDialog,
  PageHeader,
  StatCard,
} from '../components/ui';

const ACTIVITY_TYPES = [
  { value: 'FEEDING', label: 'Feeding', icon: Utensils },
  { value: 'SLEEP', label: 'Sleep', icon: Moon },
  { value: 'DIAPER', label: 'Diaper', icon: Droplets },
  { value: 'BATH', label: 'Bath', icon: Bath },
  { value: 'PLAY', label: 'Playtime', icon: Gamepad2 },
  { value: 'OTHER', label: 'Other', icon: Activity },
];

function formatDuration(minutes) {
  if (minutes == null) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins}m`;
}

function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatDateTimeInZone(isoString, timezone = 'UTC') {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone: timezone || 'UTC',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function shiftDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().split('T')[0];
}

function ActivityForm({ initialItem = null, defaultType = 'FEEDING', onSubmit, onCancel }) {
  const [nowLocal] = useState(() => toLocalDateTimeInput(new Date().toISOString()));
  const [activityType, setActivityType] = useState(initialItem?.activityType || defaultType);
  const [startLocal, setStartLocal] = useState(
    initialItem?.startTime ? toLocalDateTimeInput(initialItem.startTime) : nowLocal
  );
  const [endLocal, setEndLocal] = useState(
    initialItem?.endTime ? toLocalDateTimeInput(initialItem.endTime) : ''
  );
  const [durationMinutes, setDurationMinutes] = useState(
    initialItem?.durationMinutes != null ? String(initialItem.durationMinutes) : ''
  );
  const [feedingQuantity, setFeedingQuantity] = useState(
    initialItem?.feedingQuantity != null ? String(initialItem.feedingQuantity) : ''
  );
  const [feedingUnit, setFeedingUnit] = useState(initialItem?.feedingUnit || 'ML');
  const [feedingType, setFeedingType] = useState(initialItem?.feedingType || 'BREASTMILK');
  const [diaperType, setDiaperType] = useState(initialItem?.diaperType || 'WET');
  const [notes, setNotes] = useState(initialItem?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!startLocal) {
      setError('Start date and time are required.');
      return;
    }

    const startDate = new Date(startLocal);
    if (Number.isNaN(startDate.getTime())) {
      setError('Invalid start timestamp.');
      return;
    }

    let endIso = null;
    if (endLocal) {
      const endDate = new Date(endLocal);
      if (endDate < startDate) {
        setError('End time cannot be before start time.');
        return;
      }
      endIso = endDate.toISOString();
    }

    const payload = {
      activityType,
      startTime: startDate.toISOString(),
      endTime: endIso,
      durationMinutes: !endIso && durationMinutes.trim() ? Number(durationMinutes) : null,
      feedingQuantity:
        activityType === 'FEEDING' && feedingQuantity.trim() ? Number(feedingQuantity) : null,
      feedingUnit: activityType === 'FEEDING' && feedingQuantity.trim() ? feedingUnit : null,
      feedingType: activityType === 'FEEDING' ? feedingType : null,
      diaperType: activityType === 'DIAPER' ? diaperType : null,
      notes: notes.trim() || null,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(extractApiError(err, 'Could not save activity.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AlertBanner type="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="act-type" className="block text-sm font-medium text-ink mb-1.5">
            Activity type *
          </label>
          <select
            id="act-type"
            value={activityType}
            onChange={(e) => setActivityType(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          >
            {ACTIVITY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="act-start" className="block text-sm font-medium text-ink mb-1.5">
            Start time *
          </label>
          <input
            id="act-start"
            type="datetime-local"
            required
            value={startLocal}
            onChange={(e) => setStartLocal(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        {activityType !== 'DIAPER' && (
          <>
            <div>
              <label htmlFor="act-end" className="block text-sm font-medium text-ink mb-1.5">
                End time (optional)
              </label>
              <input
                id="act-end"
                type="datetime-local"
                value={endLocal}
                onChange={(e) => setEndLocal(e.target.value)}
                className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
              />
            </div>

            {!endLocal && (
              <div>
                <label htmlFor="act-duration" className="block text-sm font-medium text-ink mb-1.5">
                  Duration (minutes, optional)
                </label>
                <input
                  id="act-duration"
                  type="number"
                  min="0"
                  max="1440"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  placeholder="30"
                  className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
                />
              </div>
            )}
          </>
        )}

        {activityType === 'FEEDING' && (
          <>
            <div>
              <label htmlFor="act-feed-type" className="block text-sm font-medium text-ink mb-1.5">
                Feeding type
              </label>
              <select
                id="act-feed-type"
                value={feedingType}
                onChange={(e) => setFeedingType(e.target.value)}
                className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
              >
                <option value="BREASTMILK">Breastmilk</option>
                <option value="FORMULA">Formula</option>
                <option value="SOLID">Solid Food</option>
                <option value="MIXED">Mixed</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="act-feed-qty" className="block text-sm font-medium text-ink mb-1.5">
                  Quantity
                </label>
                <input
                  id="act-feed-qty"
                  type="number"
                  step="0.5"
                  min="0.1"
                  value={feedingQuantity}
                  onChange={(e) => setFeedingQuantity(e.target.value)}
                  placeholder="120"
                  className="w-full rounded-xl border border-sage-200 bg-white px-3 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="act-feed-unit" className="block text-sm font-medium text-ink mb-1.5">
                  Unit
                </label>
                <select
                  id="act-feed-unit"
                  value={feedingUnit}
                  onChange={(e) => setFeedingUnit(e.target.value)}
                  className="w-full rounded-xl border border-sage-200 bg-white px-3 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
                >
                  <option value="ML">mL</option>
                  <option value="OZ">oz</option>
                  <option value="MINUTES">min</option>
                </select>
              </div>
            </div>
          </>
        )}

        {activityType === 'DIAPER' && (
          <div>
            <label htmlFor="act-diaper" className="block text-sm font-medium text-ink mb-1.5">
              Diaper type *
            </label>
            <select
              id="act-diaper"
              value={diaperType}
              onChange={(e) => setDiaperType(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
            >
              <option value="WET">Wet</option>
              <option value="DIRTY">Dirty</option>
              <option value="BOTH">Both</option>
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="act-notes" className="block text-sm font-medium text-ink mb-1.5">
            Notes
          </label>
          <textarea
            id="act-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional observation"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-sage-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sage-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-sage-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? 'Saving...' : initialItem ? 'Update Activity' : 'Save Activity'}
        </button>
      </div>
    </form>
  );
}

export default function ActivitiesPage() {
  const { user } = useAuth();
  const { babies, selectedBaby, loadingBabies } = useBaby();
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [typeFilter, setTypeFilter] = useState('');
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [defaultType, setDefaultType] = useState('FEEDING');
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async (babyId, dateStr, filterType) => {
    if (!babyId) return;
    setLoading(true);
    setError('');
    try {
      const params = { from: dateStr, to: dateStr };
      if (filterType) params.type = filterType;
      const [listData, summaryData] = await Promise.all([
        listActivities(babyId, params),
        getActivitySummary(babyId, dateStr),
      ]);
      setItems(listData);
      setSummary(summaryData);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load daily activities.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function sync() {
      if (!selectedBaby?.id) return;
      try {
        const params = { from: selectedDate, to: selectedDate };
        if (typeFilter) params.type = typeFilter;
        const [listData, summaryData] = await Promise.all([
          listActivities(selectedBaby.id, params),
          getActivitySummary(selectedBaby.id, selectedDate),
        ]);
        if (active) {
          setItems(listData);
          setSummary(summaryData);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load daily activities.'));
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
  }, [selectedBaby?.id, selectedDate, typeFilter]);

  async function handleSave(payload) {
    if (!selectedBaby?.id) return;
    if (editingItem) {
      await updateActivity(selectedBaby.id, editingItem.id, payload);
      setSuccess('Activity updated.');
    } else {
      await createActivity(selectedBaby.id, payload);
      setSuccess('Activity logged.');
    }
    setModalOpen(false);
    setEditingItem(null);
    await loadData(selectedBaby.id, selectedDate, typeFilter);
  }

  async function handleConfirmDelete() {
    if (!selectedBaby?.id || !deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError('');
    setSuccess('');
    try {
      await deleteActivity(selectedBaby.id, deleteTarget.id);
      setDeleteTarget(null);
      setSuccess('Activity deleted.');
      await loadData(selectedBaby.id, selectedDate, typeFilter);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete activity.'));
    } finally {
      setBusyId(null);
    }
  }

  function openQuickLog(type) {
    setEditingItem(null);
    setDefaultType(type);
    setSuccess('');
    setModalOpen(true);
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <EmptyState
        icon={Baby}
        title="No baby profile selected"
        description="Add a baby profile first to log feeding, sleep, diaper changes, and playtime."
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

  const weeklyData = (summary?.weeklyBreakdown || []).map((d) => ({
    date: d.date.slice(5),
    sleepHours: Number((d.sleepMinutes / 60).toFixed(1)),
    feedings: d.feedingCount,
    diapers: d.diaperCount,
  }));

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        title={`Daily Activities${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
        subtitle={`Track feeding, sleep, diaper changes, baths, and playtime (${user?.timezone || 'UTC'}).`}
        action={
          <button
            type="button"
            disabled={!selectedBaby}
            onClick={() => openQuickLog('FEEDING')}
            className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Log Activity
          </button>
        }
      />

      {/* Quick Logging Buttons */}
      <div className="flex flex-wrap gap-2">
        {ACTIVITY_TYPES.slice(0, 5).map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            disabled={!selectedBaby}
            onClick={() => openQuickLog(value)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
          >
            <Icon className="h-3.5 w-3.5 text-sage-600" />
            Quick Log {label}
          </button>
        ))}
      </div>

      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={success} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Sleep Duration"
          value={formatDuration(summary?.totalSleepMinutes ?? 0)}
          hint={`On ${selectedDate}`}
          icon={Moon}
        />
        <StatCard
          label="Feeding Sessions"
          value={summary?.feedingCount ?? 0}
          hint={`On ${selectedDate}`}
          icon={Utensils}
          toneClass="bg-peach-100 text-ink"
        />
        <StatCard
          label="Diaper Changes"
          value={summary?.diaperCount ?? 0}
          hint={`On ${selectedDate}`}
          icon={Droplets}
          toneClass="bg-lavender-100 text-ink"
        />
        <StatCard
          label="Total Logged"
          value={summary?.totalActivities ?? 0}
          hint={`On ${selectedDate}`}
          icon={Clock}
        />
      </div>

      {/* Date Navigation & Activity Type Filter */}
      <div className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous day"
            onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
            className="p-2 rounded-xl border border-sage-200 hover:bg-sage-50 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <input
            type="date"
            aria-label="Selected activity date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
          <button
            type="button"
            aria-label="Next day"
            onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
            className="p-2 rounded-xl border border-sage-200 hover:bg-sage-50 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <select
          aria-label="Filter by activity type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
        >
          <option value="">All activities</option>
          {ACTIVITY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Weekly Activity Chart */}
      {weeklyData.length > 0 && (
        <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs min-w-0">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-ink">7-Day Activity Overview</h2>
            <p className="text-xs text-muted">Recorded feedings, diapers, and sleep hours</p>
          </div>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={weeklyData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f4ec" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#68766f' }} />
                <YAxis tick={{ fontSize: 11, fill: '#68766f' }} width={35} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="sleepHours" name="Sleep (hrs)" fill="#416857" radius={[4, 4, 0, 0]} />
                <Bar dataKey="feedings" name="Feedings" fill="#d99b78" radius={[4, 4, 0, 0]} />
                <Bar dataKey="diapers" name="Diapers" fill="#9a8ec4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Daily Timeline */}
      {loading ? (
        <LoadingCard message="Loading activities..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Activity}
          title={`No activities logged for ${selectedDate}`}
          description="Use the quick log buttons above to record feeding, sleep, or diaper changes."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const typeMeta = ACTIVITY_TYPES.find((t) => t.value === item.activityType);
            const Icon = typeMeta?.icon || Activity;
            return (
              <article
                key={item.id}
                className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <span className="h-9 w-9 rounded-xl bg-sage-100 text-sage-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink">
                        {typeMeta?.label || item.activityType}
                      </h3>
                      {item.durationMinutes != null && (
                        <span className="text-xs text-muted bg-sage-50 px-2 py-0.5 rounded-full">
                          {formatDuration(item.durationMinutes)}
                        </span>
                      )}
                      {item.feedingType && (
                        <span className="text-xs text-muted bg-peach-100/70 px-2 py-0.5 rounded-full">
                          {item.feedingType}
                          {item.feedingQuantity != null
                            ? ` · ${item.feedingQuantity} ${item.feedingUnit || ''}`
                            : ''}
                        </span>
                      )}
                      {item.diaperType && (
                        <span className="text-xs text-muted bg-lavender-100 px-2 py-0.5 rounded-full">
                          {item.diaperType}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {formatDateTimeInZone(item.startTime, user?.timezone)}
                      {item.endTime ? ` → ${formatDateTimeInZone(item.endTime, user?.timezone)}` : ''}
                    </p>
                    {item.notes && <p className="text-xs text-muted mt-1">{item.notes}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(item);
                      setDefaultType(item.activityType);
                      setSuccess('');
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ModalDialog
        isOpen={modalOpen}
        title={editingItem ? 'Edit Activity' : 'Log Activity'}
        subtitle={selectedBaby ? `For ${selectedBaby.name}` : undefined}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
      >
        <ActivityForm
          key={editingItem ? `act-${editingItem.id}` : `act-new-${defaultType}-${modalOpen}`}
          initialItem={editingItem}
          defaultType={defaultType}
          onSubmit={handleSave}
          onCancel={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
        />
      </ModalDialog>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Activity"
        message="Delete this logged activity entry?"
        confirmLabel="Delete"
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageTransition>
  );
}
