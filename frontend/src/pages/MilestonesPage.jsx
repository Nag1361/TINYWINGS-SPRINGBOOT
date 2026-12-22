import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Edit3, Plus, Sparkles, Target, Trash2 } from 'lucide-react';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import {
  createMilestone,
  deleteMilestone,
  getMilestoneSummary,
  listMilestones,
  updateMilestone,
  updateMilestoneStatus,
} from '../services/milestoneService';
import { PageTransition } from '../components/motion';
import {
  AlertBanner,
  ConfirmDialog,
  EmptyState,
  LoadingCard,
  ModalDialog,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../components/ui';

const CATEGORIES = [
  { value: 'PHYSICAL', label: 'Physical' },
  { value: 'COGNITIVE', label: 'Cognitive' },
  { value: 'COMMUNICATION', label: 'Communication' },
  { value: 'SOCIAL_EMOTIONAL', label: 'Social & Emotional' },
  { value: 'OTHER', label: 'Other' },
];

function formatCategory(cat) {
  return CATEGORIES.find((c) => c.value === cat)?.label || cat;
}

function MilestoneForm({ baby, initialItem = null, onSubmit, onCancel }) {
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [title, setTitle] = useState(initialItem?.title || '');
  const [category, setCategory] = useState(initialItem?.category || 'PHYSICAL');
  const [description, setDescription] = useState(initialItem?.description || '');
  const [targetDate, setTargetDate] = useState(initialItem?.targetDate || '');
  const [status, setStatus] = useState(initialItem?.status || 'PLANNED');
  const [achievedDate, setAchievedDate] = useState(initialItem?.achievedDate || '');
  const [notes, setNotes] = useState(initialItem?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Milestone title is required.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        category,
        description: description.trim() || null,
        targetDate: targetDate || null,
        status,
        achievedDate: status === 'ACHIEVED' ? achievedDate || todayIso : null,
        notes: notes.trim() || null,
      });
    } catch (err) {
      setError(extractApiError(err, 'Could not save milestone.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AlertBanner type="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="ms-title" className="block text-sm font-medium text-ink mb-1.5">
            Milestone title *
          </label>
          <input
            id="ms-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="First social smile, Rolls over, First word"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="ms-category" className="block text-sm font-medium text-ink mb-1.5">
            Category *
          </label>
          <select
            id="ms-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ms-status" className="block text-sm font-medium text-ink mb-1.5">
            Status
          </label>
          <select
            id="ms-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          >
            <option value="PLANNED">Planned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="ACHIEVED">Achieved</option>
          </select>
        </div>

        <div>
          <label htmlFor="ms-target" className="block text-sm font-medium text-ink mb-1.5">
            Target date (optional)
          </label>
          <input
            id="ms-target"
            type="date"
            min={baby?.dateOfBirth || undefined}
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        {status === 'ACHIEVED' && (
          <div>
            <label htmlFor="ms-achieved" className="block text-sm font-medium text-ink mb-1.5">
              Achieved date
            </label>
            <input
              id="ms-achieved"
              type="date"
              max={todayIso}
              min={baby?.dateOfBirth || undefined}
              value={achievedDate}
              onChange={(e) => setAchievedDate(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
            />
          </div>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="ms-desc" className="block text-sm font-medium text-ink mb-1.5">
            Description
          </label>
          <textarea
            id="ms-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you observed"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="ms-notes" className="block text-sm font-medium text-ink mb-1.5">
            Notes
          </label>
          <input
            id="ms-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional caregiver note"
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
          {submitting ? 'Saving...' : initialItem ? 'Update Milestone' : 'Save Milestone'}
        </button>
      </div>
    </form>
  );
}

export default function MilestonesPage() {
  const { babies, selectedBaby, loadingBabies } = useBaby();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async (babyId, cat, st) => {
    if (!babyId) return;
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (cat) params.category = cat;
      if (st) params.status = st;
      const [listData, summaryData] = await Promise.all([
        listMilestones(babyId, params),
        getMilestoneSummary(babyId),
      ]);
      setItems(listData);
      setSummary(summaryData);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load milestones.'));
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
        if (categoryFilter) params.category = categoryFilter;
        if (statusFilter) params.status = statusFilter;
        const [listData, summaryData] = await Promise.all([
          listMilestones(selectedBaby.id, params),
          getMilestoneSummary(selectedBaby.id),
        ]);
        if (active) {
          setItems(listData);
          setSummary(summaryData);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load milestones.'));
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
  }, [selectedBaby?.id, categoryFilter, statusFilter]);

  async function handleSave(payload) {
    if (!selectedBaby?.id) return;
    if (editingItem) {
      await updateMilestone(selectedBaby.id, editingItem.id, payload);
      setSuccess('Milestone updated.');
    } else {
      await createMilestone(selectedBaby.id, payload);
      setSuccess('Milestone added.');
    }
    setModalOpen(false);
    setEditingItem(null);
    await loadData(selectedBaby.id, categoryFilter, statusFilter);
  }

  async function handleMarkAchieved(item) {
    if (!selectedBaby?.id) return;
    setBusyId(item.id);
    setError('');
    setSuccess('');
    try {
      const todayIso = new Date().toISOString().split('T')[0];
      await updateMilestoneStatus(selectedBaby.id, item.id, {
        status: 'ACHIEVED',
        achievedDate: todayIso,
      });
      setSuccess(`"${item.title}" marked as achieved.`);
      await loadData(selectedBaby.id, categoryFilter, statusFilter);
    } catch (err) {
      setError(extractApiError(err, 'Could not update milestone status.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!selectedBaby?.id || !deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError('');
    setSuccess('');
    try {
      await deleteMilestone(selectedBaby.id, deleteTarget.id);
      setDeleteTarget(null);
      setSuccess('Milestone deleted.');
      await loadData(selectedBaby.id, categoryFilter, statusFilter);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete milestone.'));
    } finally {
      setBusyId(null);
    }
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="No baby profile selected"
        description="Add a baby profile first to celebrate and track developmental milestones."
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

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        title={`Developmental Milestones${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
        subtitle="Record physical, cognitive, communication, and social moments at your child's own pace."
        action={
          <button
            type="button"
            disabled={!selectedBaby}
            onClick={() => {
              setEditingItem(null);
              setSuccess('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Milestone
          </button>
        }
      />

      <AlertBanner
        type="info"
        message="Every baby develops at their own pace. Milestone entries are personal observations, not a medical diagnosis—discuss any questions with your pediatrician."
      />
      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={success} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Milestones" value={summary?.totalCount ?? 0} icon={Sparkles} />
        <StatCard
          label="In Progress / Planned"
          value={(summary?.inProgressCount ?? 0) + (summary?.plannedCount ?? 0)}
          icon={Target}
          toneClass="bg-lavender-100 text-ink"
        />
        <StatCard label="Achieved" value={summary?.achievedCount ?? 0} icon={Award} />
      </div>

      {/* Category Progress */}
      {summary?.byCategory?.length > 0 && (
        <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-ink mb-3">Progress by Category</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {summary.byCategory.map((cat) => {
              const pct = cat.total > 0 ? Math.round((cat.achieved / cat.total) * 100) : 0;
              return (
                <div key={cat.category} className="rounded-xl bg-sage-50/70 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{formatCategory(cat.category)}</span>
                    <span className="text-muted">
                      {cat.achieved}/{cat.total}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-sage-200/70 overflow-hidden">
                    <div
                      className="h-full bg-sage-600 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Category & Status Filters */}
      <div className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('')}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
              categoryFilter === ''
                ? 'bg-sage-600 text-white'
                : 'bg-sage-50 text-ink hover:bg-sage-100'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategoryFilter(c.value)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                categoryFilter === c.value
                  ? 'bg-sage-600 text-white'
                  : 'bg-sage-50 text-ink hover:bg-sage-100'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by milestone status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="ml-auto rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs text-ink focus:border-sage-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="PLANNED">Planned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="ACHIEVED">Achieved</option>
        </select>
      </div>

      {/* Cards & Timeline */}
      {loading ? (
        <LoadingCard message="Loading milestones..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No milestones recorded"
          description="Add a developmental milestone to track new skills and cherished firsts."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="text-[11px] font-medium text-muted bg-sage-50 px-2.5 py-0.5 rounded-full">
                    {formatCategory(item.category)}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-ink">{item.title}</h2>
                {item.description && <p className="text-sm text-muted">{item.description}</p>}
                <p className="text-xs text-muted">
                  {item.achievedDate
                    ? `Achieved: ${item.achievedDate}`
                    : item.targetDate
                      ? `Target date: ${item.targetDate}`
                      : 'No target date set'}
                </p>
                {item.notes && <p className="text-xs text-muted italic">{item.notes}</p>}
              </div>

              <div className="pt-3 border-t border-sage-100 flex flex-wrap items-center gap-2">
                {item.status !== 'ACHIEVED' && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleMarkAchieved(item)}
                    className="inline-flex items-center gap-1 rounded-xl bg-sage-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sage-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Achieved
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(item);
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
          ))}
        </div>
      )}

      {/* Achievement Timeline */}
      {summary?.recentAchieved?.length > 0 && (
        <section className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs">
          <h2 className="text-base font-semibold text-ink mb-3">Achievement Timeline</h2>
          <ol className="space-y-3 border-l-2 border-sage-200 pl-4">
            {summary.recentAchieved.map((m) => (
              <li key={m.id} className="text-sm">
                <span className="font-semibold text-ink">{m.title}</span>{' '}
                <span className="text-xs text-muted">
                  ({formatCategory(m.category)} · {m.achievedDate})
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <ModalDialog
        isOpen={modalOpen}
        title={editingItem ? 'Edit Milestone' : 'Add Milestone'}
        subtitle={selectedBaby ? `For ${selectedBaby.name}` : undefined}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
      >
        <MilestoneForm
          key={editingItem ? `ms-${editingItem.id}` : `ms-new-${modalOpen}`}
          baby={selectedBaby}
          initialItem={editingItem}
          onSubmit={handleSave}
          onCancel={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
        />
      </ModalDialog>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Milestone"
        message={deleteTarget ? `Delete milestone "${deleteTarget.title}"?` : ''}
        confirmLabel="Delete"
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageTransition>
  );
}
