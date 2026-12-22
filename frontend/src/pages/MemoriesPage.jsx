import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  Camera,
  Edit3,
  Heart,
  ImagePlus,
  Maximize2,
  Plus,
  Trash2,
} from 'lucide-react';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import {
  createMemory,
  deleteMemory,
  deleteMemoryImage,
  listMemories,
  updateMemory,
  uploadMemoryImage,
} from '../services/memoryService';
import ProtectedImage from '../components/ProtectedImage';
import { PageTransition } from '../components/motion';
import {
  AlertBanner,
  ConfirmDialog,
  EmptyState,
  LoadingCard,
  ModalDialog,
  PageHeader,
} from '../components/ui';

const CATEGORIES = [
  { value: 'FIRST_MOMENTS', label: 'First Moments' },
  { value: 'BIRTHDAYS', label: 'Birthdays' },
  { value: 'FAMILY_MOMENTS', label: 'Family Moments' },
  { value: 'ACHIEVEMENTS', label: 'Achievements' },
  { value: 'CELEBRATIONS', label: 'Celebrations' },
  { value: 'EVERYDAY_MEMORIES', label: 'Everyday Memories' },
  { value: 'OTHER', label: 'Other' },
];

function formatCategory(cat) {
  return CATEGORIES.find((c) => c.value === cat)?.label || cat;
}

function MemoryForm({ baby, initialItem = null, onSubmit, onCancel }) {
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);
  const [title, setTitle] = useState(initialItem?.title || '');
  const [memoryDate, setMemoryDate] = useState(initialItem?.memoryDate || todayIso);
  const [category, setCategory] = useState(initialItem?.category || 'FIRST_MOMENTS');
  const [description, setDescription] = useState(initialItem?.description || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.');
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Memory title is required.');
      return;
    }
    if (!memoryDate) {
      setError('Memory date is required.');
      return;
    }
    if (baby?.dateOfBirth && memoryDate < baby.dateOfBirth) {
      setError(`Memory date cannot be before ${baby.name}'s date of birth.`);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          title: title.trim(),
          description: description.trim() || null,
          memoryDate,
          category,
        },
        selectedFile
      );
    } catch (err) {
      setError(extractApiError(err, 'Could not save memory.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AlertBanner type="error" message={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="mem-title" className="block text-sm font-medium text-ink mb-1.5">
            Title *
          </label>
          <input
            id="mem-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="First steps, Birthday picnic, Storytime"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="mem-date" className="block text-sm font-medium text-ink mb-1.5">
            Memory date *
          </label>
          <input
            id="mem-date"
            type="date"
            required
            max={todayIso}
            min={baby?.dateOfBirth || undefined}
            value={memoryDate}
            onChange={(e) => setMemoryDate(e.target.value)}
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="mem-cat" className="block text-sm font-medium text-ink mb-1.5">
            Category *
          </label>
          <select
            id="mem-cat"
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

        <div className="sm:col-span-2">
          <label htmlFor="mem-desc" className="block text-sm font-medium text-ink mb-1.5">
            Story / Description
          </label>
          <textarea
            id="mem-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write down the details you want to remember"
            className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="mem-photo" className="block text-sm font-medium text-ink mb-1.5">
            Photograph (JPEG, PNG, or WebP, max 5 MB)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="mem-photo"
              className="inline-flex items-center gap-2 rounded-xl border border-sage-200 bg-sage-50/70 px-3.5 py-2 text-xs font-medium text-ink hover:bg-sage-100 cursor-pointer"
            >
              <ImagePlus className="h-4 w-4 text-sage-600" />
              <span>{selectedFile ? selectedFile.name : 'Choose Image'}</span>
            </label>
            <input
              id="mem-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Selected preview"
              className="mt-3 h-36 w-full object-cover rounded-xl border border-sage-200"
            />
          )}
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
          {submitting ? 'Saving...' : initialItem ? 'Update Memory' : 'Save Memory'}
        </button>
      </div>
    </form>
  );
}

export default function MemoriesPage() {
  const { babies, selectedBaby, loadingBabies } = useBaby();
  const [items, setItems] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async (babyId, cat, sort) => {
    if (!babyId) return;
    setLoading(true);
    setError('');
    try {
      const params = { sort };
      if (cat) params.category = cat;
      const list = await listMemories(babyId, params);
      setItems(list);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load baby memories.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function sync() {
      if (!selectedBaby?.id) return;
      try {
        const params = { sort: sortOrder };
        if (categoryFilter) params.category = categoryFilter;
        const list = await listMemories(selectedBaby.id, params);
        if (active) {
          setItems(list);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load baby memories.'));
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
  }, [selectedBaby?.id, categoryFilter, sortOrder]);

  async function handleSave(payload, file) {
    if (!selectedBaby?.id) return;
    let saved;
    if (editingItem) {
      saved = await updateMemory(selectedBaby.id, editingItem.id, payload);
      if (file) {
        await uploadMemoryImage(selectedBaby.id, saved.id, file);
      }
      setSuccess('Memory updated.');
    } else {
      saved = await createMemory(selectedBaby.id, payload);
      if (file) {
        await uploadMemoryImage(selectedBaby.id, saved.id, file);
      }
      setSuccess('Memory saved.');
    }
    setModalOpen(false);
    setEditingItem(null);
    await loadData(selectedBaby.id, categoryFilter, sortOrder);
  }

  async function handleQuickImageUpload(memoryId, e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedBaby?.id) return;
    setBusyId(memoryId);
    setError('');
    setSuccess('');
    try {
      await uploadMemoryImage(selectedBaby.id, memoryId, file);
      setSuccess('Photograph uploaded.');
      await loadData(selectedBaby.id, categoryFilter, sortOrder);
    } catch (err) {
      setError(extractApiError(err, 'Could not upload photograph.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemoveImage(memoryId) {
    if (!selectedBaby?.id) return;
    setBusyId(memoryId);
    setError('');
    setSuccess('');
    try {
      await deleteMemoryImage(selectedBaby.id, memoryId);
      setSuccess('Photograph removed.');
      await loadData(selectedBaby.id, categoryFilter, sortOrder);
    } catch (err) {
      setError(extractApiError(err, 'Could not remove photograph.'));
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
      await deleteMemory(selectedBaby.id, deleteTarget.id);
      setDeleteTarget(null);
      setSuccess('Memory deleted.');
      await loadData(selectedBaby.id, categoryFilter, sortOrder);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete memory.'));
    } finally {
      setBusyId(null);
    }
  }

  if (!loadingBabies && babies.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="No baby profile selected"
        description="Add a baby profile first to start a private memory timeline and photo gallery."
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
        title={`Memories & Gallery${selectedBaby ? ` — ${selectedBaby.name}` : ''}`}
        subtitle="A warm, private keepsake timeline and photo gallery accessible only to your family account."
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
            Add Memory
          </button>
        }
      />

      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={success} />

      {/* Category & Sort Controls */}
      <div className="rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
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

        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-sage-600" />
          {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
        </button>
      </div>

      {loading ? (
        <LoadingCard message="Loading private memories..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No memories yet"
          description="Capture your baby's first moments, birthdays, and everyday joys in your private gallery."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const isBusy = busyId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-2xl bg-white border border-sage-200/80 shadow-xs overflow-hidden flex flex-col"
              >
                {item.hasImage ? (
                  <div className="relative group">
                    <ProtectedImage
                      imageUrl={item.imageUrl}
                      alt={item.title}
                      cacheKey={item.updatedAt}
                      className="w-full h-48 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setViewingItem(item)}
                      aria-label={`View photo for ${item.title}`}
                      className="absolute bottom-2 right-2 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-medium text-ink shadow-xs hover:bg-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Maximize2 className="h-3 w-3" />
                      View
                    </button>
                  </div>
                ) : (
                  <div className="h-36 bg-peach-100/40 border-b border-sage-100 flex items-center justify-center px-4 text-center">
                    <Heart className="h-8 w-8 text-sage-600/50" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full bg-sage-100 text-sage-700 font-medium px-2.5 py-0.5">
                        {formatCategory(item.category)}
                      </span>
                      <span className="text-muted">{item.memoryDate}</span>
                    </div>
                    <h2 className="text-base font-semibold text-ink">{item.title}</h2>
                    {item.description && (
                      <p className="text-sm text-muted line-clamp-3">{item.description}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-sage-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <label className="inline-flex items-center gap-1 rounded-lg border border-sage-200 bg-white px-2.5 py-1 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer">
                        <Camera className="h-3.5 w-3.5 text-sage-600" />
                        <span>{item.hasImage ? 'Replace' : 'Add Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={isBusy}
                          onChange={(e) => handleQuickImageUpload(item.id, e)}
                          className="sr-only"
                        />
                      </label>
                      {item.hasImage && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemoveImage(item.id)}
                          className="rounded-lg px-2 py-1 text-xs text-muted hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setSuccess('');
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-sage-200 px-2.5 py-1 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Viewer */}
      <ModalDialog
        isOpen={Boolean(viewingItem)}
        title={viewingItem?.title || 'Memory Photo'}
        subtitle={
          viewingItem ? `${formatCategory(viewingItem.category)} · ${viewingItem.memoryDate}` : undefined
        }
        onClose={() => setViewingItem(null)}
        maxWidth="max-w-2xl"
      >
        {viewingItem && (
          <div className="space-y-3">
            <ProtectedImage
              imageUrl={viewingItem.imageUrl}
              alt={viewingItem.title}
              cacheKey={viewingItem.updatedAt}
              className="w-full max-h-[65vh] object-contain rounded-xl bg-sage-50"
            />
            {viewingItem.description && (
              <p className="text-sm text-muted">{viewingItem.description}</p>
            )}
          </div>
        )}
      </ModalDialog>

      <ModalDialog
        isOpen={modalOpen}
        title={editingItem ? 'Edit Memory' : 'Add Memory'}
        subtitle={selectedBaby ? `For ${selectedBaby.name}` : undefined}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
      >
        <MemoryForm
          key={editingItem ? `mem-${editingItem.id}` : `mem-new-${modalOpen}`}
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
        title="Delete Memory"
        message={
          deleteTarget
            ? `Delete memory "${deleteTarget.title}" and any attached photograph?`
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
