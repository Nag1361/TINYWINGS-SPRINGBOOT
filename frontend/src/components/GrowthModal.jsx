import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { extractApiError } from '../services/api';

export default function GrowthModal({
  isOpen,
  baby,
  initialRecord = null,
  onClose,
  onSave,
}) {
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [measurementDate, setMeasurementDate] = useState(
    initialRecord?.measurementDate || todayIso
  );
  const [weightKg, setWeightKg] = useState(
    initialRecord?.weightKg != null ? String(initialRecord.weightKg) : ''
  );
  const [heightCm, setHeightCm] = useState(
    initialRecord?.heightCm != null ? String(initialRecord.heightCm) : ''
  );
  const [headCircumferenceCm, setHeadCircumferenceCm] = useState(
    initialRecord?.headCircumferenceCm != null
      ? String(initialRecord.headCircumferenceCm)
      : ''
  );
  const [notes, setNotes] = useState(initialRecord?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!measurementDate) {
      setError('Measurement date is required.');
      return;
    }
    if (measurementDate > todayIso) {
      setError('Measurement date cannot be in the future.');
      return;
    }
    if (baby?.dateOfBirth && measurementDate < baby.dateOfBirth) {
      setError(`Measurement date cannot be before ${baby.name}'s date of birth (${baby.dateOfBirth}).`);
      return;
    }

    const parsedWeight = Number(weightKg);
    const parsedHeight = Number(heightCm);
    const parsedHead = headCircumferenceCm.trim() ? Number(headCircumferenceCm) : null;

    if (!weightKg.trim() || Number.isNaN(parsedWeight) || parsedWeight < 0.2 || parsedWeight > 60) {
      setError('Weight must be between 0.20 kg and 60.00 kg.');
      return;
    }
    if (!heightCm.trim() || Number.isNaN(parsedHeight) || parsedHeight < 15 || parsedHeight > 180) {
      setError('Height/length must be between 15.00 cm and 180.00 cm.');
      return;
    }
    if (parsedHead !== null && (Number.isNaN(parsedHead) || parsedHead < 15 || parsedHead > 80)) {
      setError('Head circumference must be between 15.00 cm and 80.00 cm.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          measurementDate,
          weightKg: parsedWeight,
          heightCm: parsedHeight,
          headCircumferenceCm: parsedHead,
          notes: notes.trim() || null,
        },
        initialRecord?.id || null
      );
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Could not save growth measurement.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="growth-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-sage-200 p-6 shadow-lg">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 id="growth-modal-title" className="text-lg font-semibold text-ink">
              {initialRecord ? 'Edit Growth Measurement' : 'Log Growth Measurement'}
            </h2>
            {baby && (
              <p className="text-xs text-muted mt-0.5">
                Recording measurements for {baby.name} (stored in kg and cm)
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close measurement dialog"
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-sage-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="growth-date" className="block text-sm font-medium text-ink mb-1.5">
                Measurement date *
              </label>
              <input
                id="growth-date"
                type="date"
                required
                min={baby?.dateOfBirth || undefined}
                max={todayIso}
                value={measurementDate}
                onChange={(e) => setMeasurementDate(e.target.value)}
                className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>

            <div>
              <label htmlFor="growth-weight" className="block text-sm font-medium text-ink mb-1.5">
                Weight (kg) *
              </label>
              <input
                id="growth-weight"
                type="number"
                step="0.01"
                min="0.2"
                max="60"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="5.40"
                className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>

            <div>
              <label htmlFor="growth-height" className="block text-sm font-medium text-ink mb-1.5">
                Height / Length (cm) *
              </label>
              <input
                id="growth-height"
                type="number"
                step="0.1"
                min="15"
                max="180"
                required
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="58.5"
                className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="growth-head" className="block text-sm font-medium text-ink mb-1.5">
                Head circumference (cm, optional)
              </label>
              <input
                id="growth-head"
                type="number"
                step="0.1"
                min="15"
                max="80"
                value={headCircumferenceCm}
                onChange={(e) => setHeadCircumferenceCm(e.target.value)}
                placeholder="39.2"
                className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="growth-notes" className="block text-sm font-medium text-ink mb-1.5">
                Notes (optional)
              </label>
              <textarea
                id="growth-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Checkup clinic or home scale note"
                className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-sage-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sage-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-sage-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Saving...' : initialRecord ? 'Update Measurement' : 'Save Measurement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
