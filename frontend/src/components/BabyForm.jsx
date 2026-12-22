import { useState } from 'react';
import { extractApiError } from '../services/api';

const SEX_OPTIONS = [
  { value: 'FEMALE', label: 'Female' },
  { value: 'MALE', label: 'Male' },
  { value: 'OTHER', label: 'Other' },
  { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
];

export default function BabyForm({ initialBaby = null, onSubmit, onCancel, submitLabel = 'Save Baby' }) {
  const [name, setName] = useState(initialBaby?.name || '');
  const [dateOfBirth, setDateOfBirth] = useState(initialBaby?.dateOfBirth || '');
  const [sex, setSex] = useState(initialBaby?.sex || 'PREFER_NOT_TO_SAY');
  const [birthWeightKg, setBirthWeightKg] = useState(
    initialBaby?.birthWeightKg != null ? String(initialBaby.birthWeightKg) : ''
  );
  const [birthHeightCm, setBirthHeightCm] = useState(
    initialBaby?.birthHeightCm != null ? String(initialBaby.birthHeightCm) : ''
  );
  const [bloodGroup, setBloodGroup] = useState(initialBaby?.bloodGroup || '');
  const [notes, setNotes] = useState(initialBaby?.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Baby name is required.');
      return;
    }
    if (!dateOfBirth) {
      setError('Date of birth is required.');
      return;
    }
    if (dateOfBirth > todayIso) {
      setError('Date of birth cannot be in the future.');
      return;
    }

    const payload = {
      name: name.trim(),
      dateOfBirth,
      sex,
      birthWeightKg: birthWeightKg.trim() ? Number(birthWeightKg) : null,
      birthHeightCm: birthHeightCm.trim() ? Number(birthHeightCm) : null,
      bloodGroup: bloodGroup.trim() || null,
      notes: notes.trim() || null,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(extractApiError(err, 'Could not save baby profile.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="baby-name" className="block text-sm font-medium text-ink mb-1.5">
            Baby&apos;s name *
          </label>
          <input
            id="baby-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Anya"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div>
          <label htmlFor="baby-dob" className="block text-sm font-medium text-ink mb-1.5">
            Date of birth *
          </label>
          <input
            id="baby-dob"
            type="date"
            required
            max={todayIso}
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div>
          <label htmlFor="baby-sex" className="block text-sm font-medium text-ink mb-1.5">
            Sex
          </label>
          <select
            id="baby-sex"
            value={sex}
            onChange={(e) => setSex(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          >
            {SEX_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="baby-blood" className="block text-sm font-medium text-ink mb-1.5">
            Blood group
          </label>
          <input
            id="baby-blood"
            type="text"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            placeholder="O+, A-, etc."
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div>
          <label htmlFor="baby-weight" className="block text-sm font-medium text-ink mb-1.5">
            Birth weight (kg)
          </label>
          <input
            id="baby-weight"
            type="number"
            step="0.01"
            min="0.2"
            max="15"
            value={birthWeightKg}
            onChange={(e) => setBirthWeightKg(e.target.value)}
            placeholder="3.25"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div>
          <label htmlFor="baby-height" className="block text-sm font-medium text-ink mb-1.5">
            Birth height (cm)
          </label>
          <input
            id="baby-height"
            type="number"
            step="0.1"
            min="15"
            max="120"
            value={birthHeightCm}
            onChange={(e) => setBirthHeightCm(e.target.value)}
            placeholder="50.5"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="baby-notes" className="block text-sm font-medium text-ink mb-1.5">
            Notes
          </label>
          <textarea
            id="baby-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Birth hospital, pediatrician notes, or preferences"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-sage-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sage-50 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-sage-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
