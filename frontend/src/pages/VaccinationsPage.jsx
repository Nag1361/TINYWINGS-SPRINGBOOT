import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Syringe,
  Trash2,
} from 'lucide-react';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import {
  createVaccination,
  deleteVaccination,
  getVaccinationSummary,
  listVaccinations,
  updateVaccination,
  updateVaccinationStatus,
} from '../services/vaccinationService';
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

function VaccinationForm({ baby, initialItem = null, onSubmit, onCancel }) {
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [vaccineName, setVaccineName] = useState(initialItem?.vaccineName || '');
  const [doseLabel, setDoseLabel] = useState(initialItem?.doseLabel || '');
  const [scheduledDate, setScheduledDate] = useState(initialItem?.scheduledDate || todayIso);
  const [administrationDate, setAdministrationDate] = useState(
    initialItem?.administrationDate || ''
  );
  const [status, setStatus] = useState(initialItem?.status || 'SCHEDULED');
  const [provider, setProvider] = useState(initialItem?.provider || '');
  const [notes, setNotes] = useState(initialItem?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!vaccineName.trim()) {
      setError('Vaccine name is required.');
      return;
    }
    if (!scheduledDate) {
      setError('Scheduled date is required.');
      return;
    }
    if (baby?.dateOfBirth && scheduledDate < baby.dateOfBirth) {
      setError(`Scheduled date cannot be before ${baby.name}'s date of birth (${baby.dateOfBirth}).`);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        vaccineName: vaccineName.trim(),
        doseLabel: doseLabel.trim() || null,
        scheduledDate,
        administrationDate: status === 'COMPLETED' ? administrationDate || todayIso : null,
        status,
        provider: provider.trim() || null,
        notes: notes.trim() || null,
      });
    } catch (err) {
      setError(extractApiError(err, 'Could not save vaccination record.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AlertBanner type="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="vax-name" className="block text-sm font-medium text-ink mb-1.5">
            Vaccine name *
          </label>
          <input
            id="vax-name"
            type="text"
            required
            value={vaccineName}
            onChange={(e) => setVaccineName(e.target.value)}
            placeholder="DTaP, Hepatitis B, MMR"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="vax-dose" className="block text-sm font-medium text-ink mb-1.5">
            Dose label
          </label>
          <input
            id="vax-dose"
            type="text"
            value={doseLabel}
            onChange={(e) => setDoseLabel(e.target.value)}
            placeholder="Dose 1 / Booster"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="vax-scheduled" className="block text-sm font-medium text-ink mb-1.5">
            Scheduled date *
          </label>
          <input
            id="vax-scheduled"
            type="date"
            required
            min={baby?.dateOfBirth || undefined}
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="vax-status" className="block text-sm font-medium text-ink mb-1.5">
            Status
          </label>
          <select
            id="vax-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          >
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {status === 'COMPLETED' && (
          <div>
            <label htmlFor="vax-admin-date" className="block text-sm font-medium text-ink mb-1.5">
              Administration date
            </label>
            <input
              id="vax-admin-date"
              type="date"
              max={todayIso}
              min={baby?.dateOfBirth || undefined}
              value={administrationDate}
              onChange={(e) => setAdministrationDate(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
            />
          </div>
        )}

        <div className={status === 'COMPLETED' ? '' : 'sm:col-span-2'}>
          <label htmlFor="vax-provider" className="block text-sm font-medium text-ink mb-1.5">
            Clinic / Healthcare provider
          </label>
          <input
            id="vax-provider"
            type="text"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            placeholder="Pediatric clinic name"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="vax-notes" className="block text-sm font-medium text-ink mb-1.5">
            Notes
          </label>
          <textarea
            id="vax-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Lot number, clinic guidance, or parent reminder"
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
          {submitting ? 'Saving...' : initialItem ? 'Update Vaccination' : 'Add Vaccination'}
        </button>
      </div>
    </form>
  );
}

export default function VaccinationsPage() {
  const { babies, selectedBaby, loadingBabies } = useBaby();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async (babyId, filterStatus, filterSearch) => {
    if (!babyId) return;
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterSearch.trim()) params.search = filterSearch.trim();
      const [listData, summaryData] = await Promise.all([
        listVaccinations(babyId, params),
        getVaccinationSummary(babyId),
      ]);
      setItems(listData);
      setSummary(summaryData);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load vaccinations.'));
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
        if (statusFilter) params.status = statusFilter;
        if (search.trim()) params.search = search.trim();
        const [listData, summaryData] = await Promise.all([
          listVaccinations(selectedBaby.id, params),
          getVaccinationSummary(selectedBaby.id),
        ]);
        if (active) {
          setItems(listData);
          setSummary(summaryData);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load vaccinations.'));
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
  }, [selectedBaby?.id, statusFilter, search]);

  async function handleSave(payload) {
    if (!selectedBaby?.id) return;
    if (editingItem) {
      await updateVaccination(selectedBaby.id, editingItem.id, payload);
      setSuccess('Vaccination updated.');
    } else {
      await createVaccination(selectedBaby.id, payload);
      setSuccess('Vaccination added.');
    }
    setModalOpen(false);
    setEditingItem(null);
    await loadData(selectedBaby.id, statusFilter, search);
  }

  async function handleMarkCompleted(item) {
    if (!selectedBaby?.id) return;
    setBusyId(item.id);
    setError('');
    setSuccess('');
    try {
      const todayIso = new Date().toISOString().split('T')[0];
      await updateVaccinationStatus(selectedBaby.id, item.id, {
        status: 'COMPLETED',
        administrationDate: todayIso,
      });
      setSuccess(`${item.vaccineName} marked as completed.`);
      await loadData(selectedBaby.id, statusFilter, search);
    } catch (err) {
      setError(extractApiError(err, 'Could not update vaccination status.'));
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
      await deleteVaccination(selectedBaby.id, deleteTarget.id);
      setDeleteTarget(null);
      setSuccess('Vaccination deleted.');
      await loadData(selectedBaby.id, statusFilter, search);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete vaccination.'));
    } finally {
      setBusyId(null);
    }
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <EmptyState
        icon={Syringe}
        title="No baby profile selected"
        description="Add a baby profile first to manage vaccinations recommended by your pediatrician."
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
        title={`Vaccinations${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
        subtitle="Track parent-entered immunization schedules recommended by your healthcare provider."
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
            Add Vaccination
          </button>
        }
      />

      <AlertBanner
        type="info"
        message="Schedules here are entered and managed by parents based on your pediatrician's or local health authority's recommendations."
      />
      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={success} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Recorded"
          value={summary?.totalCount ?? 0}
          hint="All tracked doses"
          icon={Syringe}
        />
        <StatCard
          label="Completed"
          value={summary?.completedCount ?? 0}
          hint="Administered doses"
          icon={CheckCircle2}
        />
        <StatCard
          label="Upcoming"
          value={summary?.scheduledCount ?? 0}
          hint="Scheduled ahead"
          icon={CalendarClock}
          toneClass="bg-peach-100 text-ink"
        />
        <StatCard
          label="Overdue"
          value={summary?.overdueCount ?? 0}
          hint="Past scheduled date"
          icon={AlertTriangle}
          toneClass="bg-red-50 text-red-700"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search vaccinations"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by vaccine, dose, or clinic..."
            className="w-full rounded-xl border border-sage-200 bg-white pl-9 pr-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by vaccination status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="OVERDUE">Overdue</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Timeline */}
      {loading ? (
        <LoadingCard message="Loading vaccinations..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Syringe}
          title="No vaccination records match"
          description="Add a vaccination schedule entry to track upcoming and completed doses."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-ink">{item.vaccineName}</h2>
                  {item.doseLabel && (
                    <span className="text-xs font-medium text-muted bg-sage-50 px-2 py-0.5 rounded-lg">
                      {item.doseLabel}
                    </span>
                  )}
                  <StatusBadge status={item.status} />
                </div>
                <p className="text-xs text-muted">
                  Scheduled: <strong className="text-ink">{item.scheduledDate}</strong>
                  {item.administrationDate && (
                    <>
                      {' · '}Administered: <strong className="text-ink">{item.administrationDate}</strong>
                    </>
                  )}
                  {item.provider && <> · Clinic: {item.provider}</>}
                </p>
                {item.notes && <p className="text-xs text-muted">{item.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {(item.status === 'SCHEDULED' || item.status === 'OVERDUE') && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleMarkCompleted(item)}
                    className="inline-flex items-center gap-1 rounded-xl bg-sage-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sage-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Completed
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

      <ModalDialog
        isOpen={modalOpen}
        title={editingItem ? 'Edit Vaccination' : 'Add Vaccination'}
        subtitle={selectedBaby ? `For ${selectedBaby.name}` : undefined}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
      >
        <VaccinationForm
          key={editingItem ? `vax-${editingItem.id}` : `vax-new-${modalOpen}`}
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
        title="Delete Vaccination"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.vaccineName}" scheduled for ${deleteTarget.scheduledDate}?`
            : ''
        }
        confirmLabel="Delete"
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageTransition>
  );
}
