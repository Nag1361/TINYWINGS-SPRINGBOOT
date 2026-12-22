import { useState } from 'react';
import { Camera, CheckCircle2, Edit3, Plus, Trash2 } from 'lucide-react';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import BabyAvatar from '../components/BabyAvatar';
import BabyForm from '../components/BabyForm';
import { PageTransition } from '../components/motion';
import { LoadingCard, PageHeader } from '../components/ui';

export default function BabiesPage() {
  const {
    babies,
    selectedBabyId,
    selectBaby,
    loadingBabies,
    babiesError,
    createBaby,
    updateBaby,
    deleteBaby,
    uploadBabyPhoto,
    deleteBabyPhoto,
  } = useBaby();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBaby, setEditingBaby] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busyBabyId, setBusyBabyId] = useState(null);

  async function handleCreate(payload) {
    setActionError('');
    await createBaby(payload);
    setShowCreateForm(false);
  }

  async function handleUpdate(payload) {
    if (!editingBaby) return;
    setActionError('');
    await updateBaby(editingBaby.id, payload);
    setEditingBaby(null);
  }

  async function handleDelete(baby) {
    if (!window.confirm(`Remove ${baby.name}'s profile? This cannot be undone.`)) {
      return;
    }
    setActionError('');
    setBusyBabyId(baby.id);
    try {
      await deleteBaby(baby.id);
    } catch (err) {
      setActionError(extractApiError(err, 'Could not delete baby profile.'));
    } finally {
      setBusyBabyId(null);
    }
  }

  async function handlePhotoSelected(babyId, event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setActionError('');
    setBusyBabyId(babyId);
    try {
      await uploadBabyPhoto(babyId, file);
    } catch (err) {
      setActionError(extractApiError(err, 'Could not upload baby photo.'));
    } finally {
      setBusyBabyId(null);
    }
  }

  async function handleRemovePhoto(babyId) {
    setActionError('');
    setBusyBabyId(babyId);
    try {
      await deleteBabyPhoto(babyId);
    } catch (err) {
      setActionError(extractApiError(err, 'Could not remove photo.'));
    } finally {
      setBusyBabyId(null);
    }
  }

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        eyebrow="Family Workspace"
        title="Baby Profiles"
        subtitle="Add your little ones, manage birth details, and switch the active child workspace."
        action={
          babies.length > 0 &&
          !showCreateForm &&
          !editingBaby && (
            <button
              type="button"
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Baby
            </button>
          )
        }
      />

      {(babiesError || actionError) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionError || babiesError}
        </div>
      )}

      {showCreateForm && (
        <section className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-ink mb-4">Add a Baby Profile</h2>
          <BabyForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
            submitLabel="Create Baby Profile"
          />
        </section>
      )}

      {editingBaby && (
        <section className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-ink mb-4">Edit {editingBaby.name}</h2>
          <BabyForm
            initialBaby={editingBaby}
            onSubmit={handleUpdate}
            onCancel={() => setEditingBaby(null)}
            submitLabel="Save Changes"
          />
        </section>
      )}

      {loadingBabies && babies.length === 0 ? (
        <LoadingCard message="Loading baby profiles..." />
      ) : babies.length === 0 && !showCreateForm ? (
        <section className="rounded-2xl bg-white border border-sage-200/80 p-8 shadow-xs">
          <div className="max-w-xl">
            <span className="inline-block rounded-full bg-peach-100 px-3 py-1 text-xs font-medium text-ink">
              First-time Onboarding
            </span>
            <h2 className="mt-3 text-xl font-bold text-ink">Add your first baby profile</h2>
            <p className="mt-1.5 text-sm text-muted">
              Create your child&apos;s profile to personalize growth charts, vaccination schedules,
              milestones, and daily activity logs.
            </p>
            <div className="mt-6">
              <BabyForm onSubmit={handleCreate} submitLabel="Add My First Baby" />
            </div>
          </div>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {babies.map((baby) => {
            const isSelected = baby.id === selectedBabyId;
            const isBusy = busyBabyId === baby.id;
            return (
              <article
                key={baby.id}
                className={`rounded-2xl bg-white border p-5 shadow-xs transition-colors ${
                  isSelected ? 'border-sage-500 ring-2 ring-sage-100' : 'border-sage-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <BabyAvatar baby={baby} sizeClass="h-14 w-14" textSizeClass="text-lg" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-ink truncate">{baby.name}</h3>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-medium text-sage-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted">
                        {baby.ageSummary} · Born {baby.dateOfBirth}
                      </p>
                    </div>
                  </div>

                  {!isSelected && (
                    <button
                      type="button"
                      onClick={() => selectBaby(baby.id)}
                      className="rounded-lg border border-sage-200 px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 shrink-0 cursor-pointer"
                    >
                      Set Active
                    </button>
                  )}
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-sage-50/70 p-3 text-xs">
                  <div>
                    <dt className="text-muted">Birth Weight</dt>
                    <dd className="font-semibold text-ink mt-0.5">
                      {baby.birthWeightKg != null ? `${baby.birthWeightKg} kg` : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Birth Height</dt>
                    <dd className="font-semibold text-ink mt-0.5">
                      {baby.birthHeightCm != null ? `${baby.birthHeightCm} cm` : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Blood Group</dt>
                    <dd className="font-semibold text-ink mt-0.5">{baby.bloodGroup || '—'}</dd>
                  </div>
                </dl>

                {baby.notes && <p className="mt-3 text-xs text-muted line-clamp-2">{baby.notes}</p>}

                <div className="mt-4 pt-3 border-t border-sage-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer">
                      <Camera className="h-3.5 w-3.5 text-sage-600" />
                      <span>{baby.hasPhoto ? 'Change Photo' : 'Add Photo'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={isBusy}
                        onChange={(e) => handlePhotoSelected(baby.id, e)}
                        className="sr-only"
                      />
                    </label>
                    {baby.hasPhoto && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemovePhoto(baby.id)}
                        className="rounded-lg px-2.5 py-1.5 text-xs text-muted hover:text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setEditingBaby(baby);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(baby)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
}
