import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Edit3,
  MapPin,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import {
  createAppointment,
  deleteAppointment,
  listAppointments,
  listUpcomingAppointments,
  updateAppointment,
  updateAppointmentStatus,
} from '../services/appointmentService';
import { PageTransition } from '../components/motion';
import {
  AlertBanner,
  ConfirmDialog,
  EmptyState,
  LoadingCard,
  ModalDialog,
  PageHeader,
  StatusBadge,
} from '../components/ui';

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
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function AppointmentForm({ initialItem = null, onSubmit, onCancel }) {
  const [defaultTime] = useState(() => {
    const dt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return toLocalDateTimeInput(dt.toISOString());
  });
  const [doctorName, setDoctorName] = useState(initialItem?.doctorName || '');
  const [specialty, setSpecialty] = useState(initialItem?.specialty || 'Pediatrics');
  const [clinicName, setClinicName] = useState(initialItem?.clinicName || '');
  const [location, setLocation] = useState(initialItem?.location || '');
  const [appointmentLocal, setAppointmentLocal] = useState(
    initialItem?.appointmentTime ? toLocalDateTimeInput(initialItem.appointmentTime) : defaultTime
  );
  const [reason, setReason] = useState(initialItem?.reason || '');
  const [status, setStatus] = useState(initialItem?.status || 'SCHEDULED');
  const [notes, setNotes] = useState(initialItem?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!doctorName.trim()) {
      setError('Doctor name is required.');
      return;
    }
    if (!appointmentLocal) {
      setError('Appointment date and time are required.');
      return;
    }
    if (!reason.trim()) {
      setError('Reason for visit is required.');
      return;
    }

    const dt = new Date(appointmentLocal);
    if (Number.isNaN(dt.getTime())) {
      setError('Invalid appointment date and time.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        doctorName: doctorName.trim(),
        specialty: specialty.trim() || null,
        clinicName: clinicName.trim() || null,
        location: location.trim() || null,
        appointmentTime: dt.toISOString(),
        reason: reason.trim(),
        status,
        notes: notes.trim() || null,
      });
    } catch (err) {
      setError(extractApiError(err, 'Could not save appointment.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AlertBanner type="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="appt-doc" className="block text-sm font-medium text-ink mb-1.5">
            Doctor name *
          </label>
          <input
            id="appt-doc"
            type="text"
            required
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="Dr. Priya Menon"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="appt-spec" className="block text-sm font-medium text-ink mb-1.5">
            Specialty
          </label>
          <input
            id="appt-spec"
            type="text"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Pediatrics"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="appt-clinic" className="block text-sm font-medium text-ink mb-1.5">
            Hospital / Clinic
          </label>
          <input
            id="appt-clinic"
            type="text"
            value={clinicName}
            onChange={(e) => setClinicName(e.target.value)}
            placeholder="Children's Clinic"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="appt-loc" className="block text-sm font-medium text-ink mb-1.5">
            Location
          </label>
          <input
            id="appt-loc"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Address or telehealth"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="appt-time" className="block text-sm font-medium text-ink mb-1.5">
            Date &amp; Time *
          </label>
          <input
            id="appt-time"
            type="datetime-local"
            required
            value={appointmentLocal}
            onChange={(e) => setAppointmentLocal(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="appt-status" className="block text-sm font-medium text-ink mb-1.5">
            Status
          </label>
          <select
            id="appt-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          >
            <option value="SCHEDULED">Scheduled</option>
            <option value="RESCHEDULED">Rescheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="appt-reason" className="block text-sm font-medium text-ink mb-1.5">
            Reason for visit *
          </label>
          <input
            id="appt-reason"
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="6-month wellness checkup"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="appt-notes" className="block text-sm font-medium text-ink mb-1.5">
            Notes
          </label>
          <textarea
            id="appt-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Questions to ask the pediatrician"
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
          {submitting ? 'Saving...' : initialItem ? 'Update Appointment' : 'Save Appointment'}
        </button>
      </div>
    </form>
  );
}

function RescheduleForm({ item, onSubmit, onCancel }) {
  const [newTimeLocal, setNewTimeLocal] = useState(
    item?.appointmentTime ? toLocalDateTimeInput(item.appointmentTime) : ''
  );
  const [notes, setNotes] = useState(item?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!newTimeLocal) {
      setError('New appointment date and time are required.');
      return;
    }
    const dt = new Date(newTimeLocal);
    if (Number.isNaN(dt.getTime())) {
      setError('Invalid appointment date and time.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        status: 'RESCHEDULED',
        appointmentTime: dt.toISOString(),
        notes: notes.trim() || null,
      });
    } catch (err) {
      setError(extractApiError(err, 'Could not reschedule appointment.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AlertBanner type="error" message={error} />
      <div>
        <label htmlFor="resched-time" className="block text-sm font-medium text-ink mb-1.5">
          New date &amp; time *
        </label>
        <input
          id="resched-time"
          type="datetime-local"
          required
          value={newTimeLocal}
          onChange={(e) => setNewTimeLocal(e.target.value)}
          className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="resched-notes" className="block text-sm font-medium text-ink mb-1.5">
          Notes
        </label>
        <input
          id="resched-notes"
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
        />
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
          {submitting ? 'Updating...' : 'Confirm Reschedule'}
        </button>
      </div>
    </form>
  );
}

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { babies, selectedBaby, loadingBabies } = useBaby();
  const [items, setItems] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [rescheduleItem, setRescheduleItem] = useState(null);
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
      const [listData, upcomingData] = await Promise.all([
        listAppointments(babyId, params),
        listUpcomingAppointments(babyId),
      ]);
      setItems(listData);
      setUpcoming(upcomingData);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load appointments.'));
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
        const [listData, upcomingData] = await Promise.all([
          listAppointments(selectedBaby.id, params),
          listUpcomingAppointments(selectedBaby.id),
        ]);
        if (active) {
          setItems(listData);
          setUpcoming(upcomingData);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load appointments.'));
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
      await updateAppointment(selectedBaby.id, editingItem.id, payload);
      setSuccess('Appointment updated.');
    } else {
      await createAppointment(selectedBaby.id, payload);
      setSuccess('Appointment saved.');
    }
    setModalOpen(false);
    setEditingItem(null);
    await loadData(selectedBaby.id, statusFilter, search);
  }

  async function handleStatusAction(item, nextStatus) {
    if (!selectedBaby?.id) return;
    setBusyId(item.id);
    setError('');
    setSuccess('');
    try {
      await updateAppointmentStatus(selectedBaby.id, item.id, { status: nextStatus });
      setSuccess(`Appointment marked as ${nextStatus.toLowerCase()}.`);
      await loadData(selectedBaby.id, statusFilter, search);
    } catch (err) {
      setError(extractApiError(err, 'Could not update appointment status.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleRescheduleSubmit(payload) {
    if (!selectedBaby?.id || !rescheduleItem) return;
    await updateAppointmentStatus(selectedBaby.id, rescheduleItem.id, payload);
    setRescheduleItem(null);
    setSuccess('Appointment rescheduled.');
    await loadData(selectedBaby.id, statusFilter, search);
  }

  async function handleConfirmDelete() {
    if (!selectedBaby?.id || !deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError('');
    setSuccess('');
    try {
      await deleteAppointment(selectedBaby.id, deleteTarget.id);
      setDeleteTarget(null);
      setSuccess('Appointment deleted.');
      await loadData(selectedBaby.id, statusFilter, search);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete appointment.'));
    } finally {
      setBusyId(null);
    }
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="No baby profile selected"
        description="Add a baby profile first to organize pediatric visits and reminders."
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

  const nextAppt = upcoming[0] || null;
  const historyItems = items.filter((a) => a.status === 'COMPLETED' || a.status === 'CANCELLED');
  const activeItems = items.filter((a) => a.status === 'SCHEDULED' || a.status === 'RESCHEDULED');

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        title={`Doctor Appointments${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
        subtitle="Keep track of pediatric checkups, clinic locations, and visit notes."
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
            Add Appointment
          </button>
        }
      />

      <AlertBanner
        type="info"
        message="Appointment entries are personal parent reminders and do not represent live clinic booking or provider confirmation."
      />
      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={success} />

      {/* Next Appointment Highlight */}
      {nextAppt && (
        <section className="rounded-2xl bg-sage-50 border border-sage-200 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-sage-700">
                Next Scheduled Visit
              </span>
              <h2 className="text-lg font-bold text-ink">
                {nextAppt.doctorName} — {nextAppt.reason}
              </h2>
              <p className="text-sm text-muted flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="h-4 w-4 text-sage-600" />
                  {formatDateTimeInZone(nextAppt.appointmentTime, user?.timezone)}
                </span>
                {(nextAppt.clinicName || nextAppt.location) && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-sage-600" />
                    {[nextAppt.clinicName, nextAppt.location].filter(Boolean).join(' · ')}
                  </span>
                )}
              </p>
            </div>
            <StatusBadge status={nextAppt.status} />
          </div>
        </section>
      )}

      {/* Search & Status Filters */}
      <div className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search appointments"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor, clinic, or reason..."
            className="w-full rounded-xl border border-sage-200 bg-white pl-9 pr-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by appointment status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-sage-200 bg-white px-3 py-2 text-sm text-ink focus:border-sage-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="RESCHEDULED">Rescheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingCard message="Loading appointments..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No appointments recorded"
          description="Add upcoming pediatric checkups or specialist visits to stay organized."
        />
      ) : (
        <div className="space-y-6">
          {/* Upcoming / Active Section */}
          {activeItems.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-ink">
                Upcoming &amp; Rescheduled ({activeItems.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {activeItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-white border border-sage-200/80 p-5 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold text-ink">{item.doctorName}</h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-xs font-medium text-sage-700">
                        {item.reason}
                        {item.specialty ? ` · ${item.specialty}` : ''}
                      </p>
                      <p className="text-xs text-muted">
                        {formatDateTimeInZone(item.appointmentTime, user?.timezone)}
                      </p>
                      {(item.clinicName || item.location) && (
                        <p className="text-xs text-muted">
                          {[item.clinicName, item.location].filter(Boolean).join(' — ')}
                        </p>
                      )}
                      {item.notes && <p className="text-xs text-muted italic">{item.notes}</p>}
                    </div>

                    <div className="pt-3 border-t border-sage-100 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleStatusAction(item, 'COMPLETED')}
                        className="inline-flex items-center gap-1 rounded-xl bg-sage-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sage-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSuccess('');
                          setRescheduleItem(item);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        Reschedule
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleStatusAction(item, 'CANCELLED')}
                        className="inline-flex items-center gap-1 rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-muted hover:bg-sage-50 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setSuccess('');
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-sage-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* History Section */}
          {historyItems.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-ink">
                Appointment History ({historyItems.length})
              </h2>
              <div className="space-y-2.5">
                {historyItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">{item.doctorName}</h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-xs text-muted mt-0.5">
                        {item.reason} · {formatDateTimeInZone(item.appointmentTime, user?.timezone)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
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
            </section>
          )}
        </div>
      )}

      <ModalDialog
        isOpen={modalOpen}
        title={editingItem ? 'Edit Appointment' : 'Add Appointment'}
        subtitle={selectedBaby ? `For ${selectedBaby.name}` : undefined}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
      >
        <AppointmentForm
          key={editingItem ? `appt-${editingItem.id}` : `appt-new-${modalOpen}`}
          initialItem={editingItem}
          onSubmit={handleSave}
          onCancel={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
        />
      </ModalDialog>

      <ModalDialog
        isOpen={Boolean(rescheduleItem)}
        title="Reschedule Appointment"
        subtitle={rescheduleItem ? `${rescheduleItem.doctorName} — ${rescheduleItem.reason}` : undefined}
        onClose={() => setRescheduleItem(null)}
        maxWidth="max-w-md"
      >
        {rescheduleItem && (
          <RescheduleForm
            key={`resched-${rescheduleItem.id}`}
            item={rescheduleItem}
            onSubmit={handleRescheduleSubmit}
            onCancel={() => setRescheduleItem(null)}
          />
        )}
      </ModalDialog>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Appointment"
        message={
          deleteTarget
            ? `Delete appointment with ${deleteTarget.doctorName} (${deleteTarget.reason})?`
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
