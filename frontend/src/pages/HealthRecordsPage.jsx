import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  Eye,
  HeartPulse,
  Pill,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import {
  createHealthRecord,
  deleteHealthRecord,
  listHealthRecords,
  updateHealthRecord,
} from '../services/healthService';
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
  { value: 'ILLNESS', label: 'Illness' },
  { value: 'SYMPTOMS', label: 'Symptoms' },
  { value: 'ALLERGY', label: 'Allergy' },
  { value: 'MEDICATION', label: 'Medication' },
  { value: 'CONSULTATION', label: 'Consultation' },
  { value: 'MEDICAL_NOTE', label: 'Medical Note' },
  { value: 'OTHER', label: 'Other' },
];

function formatCategory(cat) {
  return CATEGORIES.find((c) => c.value === cat)?.label || cat;
}

function HealthRecordForm({ baby, initialItem = null, onSubmit, onCancel }) {
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState(initialItem?.category || 'CONSULTATION');
  const [title, setTitle] = useState(initialItem?.title || '');
  const [recordDate, setRecordDate] = useState(initialItem?.recordDate || todayIso);
  const [status, setStatus] = useState(initialItem?.status || 'ACTIVE');
  const [provider, setProvider] = useState(initialItem?.provider || '');
  const [medicationName, setMedicationName] = useState(initialItem?.medicationName || '');
  const [clinicianInstructions, setClinicianInstructions] = useState(
    initialItem?.clinicianInstructions || ''
  );
  const [description, setDescription] = useState(initialItem?.description || '');
  const [notes, setNotes] = useState(initialItem?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!recordDate) {
      setError('Record date is required.');
      return;
    }
    if (baby?.dateOfBirth && recordDate < baby.dateOfBirth) {
      setError(`Record date cannot be before ${baby.name}'s date of birth.`);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        category,
        title: title.trim(),
        description: description.trim() || null,
        recordDate,
        provider: provider.trim() || null,
        medicationName: medicationName.trim() || null,
        clinicianInstructions: clinicianInstructions.trim() || null,
        status,
        notes: notes.trim() || null,
      });
    } catch (err) {
      setError(extractApiError(err, 'Could not save health record.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AlertBanner type="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="hr-cat" className="block text-sm font-medium text-ink mb-1.5">
            Category *
          </label>
          <select
            id="hr-cat"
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
          <label htmlFor="hr-status" className="block text-sm font-medium text-ink mb-1.5">
            Status
          </label>
          <select
            id="hr-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          >
            <option value="ACTIVE">Active</option>
            <option value="ONGOING">Ongoing</option>
            <option value="MONITORING">Monitoring</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div>
          <label htmlFor="hr-title" className="block text-sm font-medium text-ink mb-1.5">
            Title *
          </label>
          <input
            id="hr-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Pediatric visit, Mild cough, Vitamin D3"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="hr-date" className="block text-sm font-medium text-ink mb-1.5">
            Record date *
          </label>
          <input
            id="hr-date"
            type="date"
            required
            max={todayIso}
            min={baby?.dateOfBirth || undefined}
            value={recordDate}
            onChange={(e) => setRecordDate(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="hr-provider" className="block text-sm font-medium text-ink mb-1.5">
            Healthcare provider
          </label>
          <input
            id="hr-provider"
            type="text"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            placeholder="Dr. / Clinic name"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="hr-med" className="block text-sm font-medium text-ink mb-1.5">
            Medication name (if applicable)
          </label>
          <input
            id="hr-med"
            type="text"
            value={medicationName}
            onChange={(e) => setMedicationName(e.target.value)}
            placeholder="Entered from clinician prescription"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="hr-instr" className="block text-sm font-medium text-ink mb-1.5">
            Clinician-provided instructions
          </label>
          <input
            id="hr-instr"
            type="text"
            value={clinicianInstructions}
            onChange={(e) => setClinicianInstructions(e.target.value)}
            placeholder="Record instructions given by your doctor"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="hr-desc" className="block text-sm font-medium text-ink mb-1.5">
            Description
          </label>
          <textarea
            id="hr-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Symptoms observed or visit summary"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="hr-notes" className="block text-sm font-medium text-ink mb-1.5">
            Private notes
          </label>
          <input
            id="hr-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional parent notes"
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
          {submitting ? 'Saving...' : initialItem ? 'Update Record' : 'Save Record'}
        </button>
      </div>
    </form>
  );
}

export default function HealthRecordsPage() {
  const { babies, selectedBaby, loadingBabies } = useBaby();
  const [items, setItems] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const buildParams = useCallback(() => {
    const params = {};
    if (categoryFilter) params.category = categoryFilter;
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    if (search.trim()) params.search = search.trim();
    return params;
  }, [categoryFilter, fromDate, toDate, search]);

  const loadData = useCallback(
    async (babyId) => {
      if (!babyId) return;
      setLoading(true);
      setError('');
      try {
        const listData = await listHealthRecords(babyId, buildParams());
        setItems(listData);
      } catch (err) {
        setError(extractApiError(err, 'Failed to load health records.'));
      } finally {
        setLoading(false);
      }
    },
    [buildParams]
  );

  useEffect(() => {
    let active = true;
    async function sync() {
      if (!selectedBaby?.id) return;
      try {
        const listData = await listHealthRecords(selectedBaby.id, buildParams());
        if (active) {
          setItems(listData);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load health records.'));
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
  }, [selectedBaby?.id, buildParams]);

  async function handleSave(payload) {
    if (!selectedBaby?.id) return;
    if (editingItem) {
      await updateHealthRecord(selectedBaby.id, editingItem.id, payload);
      setSuccess('Health record updated.');
    } else {
      await createHealthRecord(selectedBaby.id, payload);
      setSuccess('Health record saved.');
    }
    setModalOpen(false);
    setEditingItem(null);
    await loadData(selectedBaby.id);
  }

  async function handleConfirmDelete() {
    if (!selectedBaby?.id || !deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError('');
    setSuccess('');
    try {
      await deleteHealthRecord(selectedBaby.id, deleteTarget.id);
      setDeleteTarget(null);
      setSuccess('Health record deleted.');
      await loadData(selectedBaby.id);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete health record.'));
    } finally {
      setBusyId(null);
    }
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <EmptyState
        icon={HeartPulse}
        title="No baby profile selected"
        description="Add a baby profile first to organize consultations, medications, and allergies."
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

  const activeCount = items.filter(
    (r) => r.status === 'ACTIVE' || r.status === 'ONGOING' || r.status === 'MONITORING'
  ).length;
  const allergyOrMedCount = items.filter(
    (r) => r.category === 'ALLERGY' || r.category === 'MEDICATION'
  ).length;

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        title={`Health Records${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
        subtitle="Private chronological log of consultations, symptoms, allergies, and clinician-provided instructions."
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
            Add Health Record
          </button>
        }
      />

      <AlertBanner
        type="info"
        message="Medical Disclaimer: Tiny Wings 2.0 stores parent-entered medical notes and clinician-provided instructions. It does not generate diagnoses, prescriptions, or dosage recommendations."
      />
      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={success} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Medical History Entries" value={items.length} icon={HeartPulse} />
        <StatCard
          label="Active / Monitoring"
          value={activeCount}
          icon={ShieldAlert}
          toneClass="bg-peach-100 text-ink"
        />
        <StatCard
          label="Allergies & Medications"
          value={allergyOrMedCount}
          icon={Pill}
          toneClass="bg-lavender-100 text-ink"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search health records"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, medication, doctor..."
            className="w-full rounded-xl border border-sage-200 bg-white pl-9 pr-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by health record category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          aria-label="Filter health records from date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
        />

        <input
          type="date"
          aria-label="Filter health records to date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <LoadingCard message="Loading health records..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={HeartPulse}
          title="No health records match"
          description="Keep allergies, consultations, and pediatrician instructions safely organized here."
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
                  <h2 className="text-base font-semibold text-ink">{item.title}</h2>
                  <span className="text-[11px] font-medium text-ink bg-sage-50 px-2.5 py-0.5 rounded-full">
                    {formatCategory(item.category)}
                  </span>
                  {item.status && <StatusBadge status={item.status} />}
                </div>
                <p className="text-xs text-muted">
                  Date: <strong className="text-ink">{item.recordDate}</strong>
                  {item.provider && <> · Provider: {item.provider}</>}
                  {item.medicationName && <> · Medication: {item.medicationName}</>}
                </p>
                {item.description && (
                  <p className="text-xs text-muted line-clamp-2">{item.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="inline-flex items-center gap-1 rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Details
                </button>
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

      {/* Details Modal */}
      <ModalDialog
        isOpen={Boolean(detailItem)}
        title={detailItem?.title || 'Health Record Details'}
        subtitle={
          detailItem
            ? `${formatCategory(detailItem.category)} · ${detailItem.recordDate}`
            : undefined
        }
        onClose={() => setDetailItem(null)}
      >
        {detailItem && (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-muted">Status</dt>
              <dd className="mt-0.5">
                <StatusBadge status={detailItem.status || 'ACTIVE'} />
              </dd>
            </div>
            {detailItem.provider && (
              <div>
                <dt className="text-xs font-medium text-muted">Healthcare Provider</dt>
                <dd className="text-ink mt-0.5">{detailItem.provider}</dd>
              </div>
            )}
            {detailItem.medicationName && (
              <div>
                <dt className="text-xs font-medium text-muted">Medication</dt>
                <dd className="text-ink mt-0.5">{detailItem.medicationName}</dd>
              </div>
            )}
            {detailItem.clinicianInstructions && (
              <div>
                <dt className="text-xs font-medium text-muted">Clinician-Provided Instructions</dt>
                <dd className="text-ink mt-0.5">{detailItem.clinicianInstructions}</dd>
              </div>
            )}
            {detailItem.description && (
              <div>
                <dt className="text-xs font-medium text-muted">Description</dt>
                <dd className="text-ink mt-0.5 whitespace-pre-wrap">{detailItem.description}</dd>
              </div>
            )}
            {detailItem.notes && (
              <div>
                <dt className="text-xs font-medium text-muted">Notes</dt>
                <dd className="text-ink mt-0.5">{detailItem.notes}</dd>
              </div>
            )}
          </dl>
        )}
      </ModalDialog>

      <ModalDialog
        isOpen={modalOpen}
        title={editingItem ? 'Edit Health Record' : 'Add Health Record'}
        subtitle={selectedBaby ? `For ${selectedBaby.name}` : undefined}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
      >
        <HealthRecordForm
          key={editingItem ? `hr-${editingItem.id}` : `hr-new-${modalOpen}`}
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
        title="Delete Health Record"
        message={deleteTarget ? `Delete health record "${deleteTarget.title}"?` : ''}
        confirmLabel="Delete"
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </PageTransition>
  );
}
