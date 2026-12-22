import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, Search, X } from 'lucide-react';

export function PageHeader({ title, subtitle, eyebrow = null, action = null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sage-600 mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-muted max-w-2xl">{subtitle}</p>}
      </div>
      {action && <div className="self-start sm:self-auto shrink-0">{action}</div>}
    </div>
  );
}

export function CardSurface({ children, className = '', hoverable = false }) {
  return (
    <div
      className={`rounded-2xl bg-white/95 backdrop-blur-xs border border-sage-200/80 shadow-[0_1px_2px_rgba(30,45,39,0.04)] ${
        hoverable
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-12px_rgba(30,45,39,0.14)] hover:border-sage-300'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionContainer({ title, subtitle = null, action = null, children, className = '' }) {
  return (
    <CardSurface className={`p-5 sm:p-6 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </CardSurface>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  toneClass = 'bg-sage-100 text-sage-700',
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 340, damping: 26 }}
      className="rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-[0_1px_2px_rgba(30,45,39,0.04)] hover:shadow-[0_12px_26px_-14px_rgba(30,45,39,0.16)] hover:border-sage-300/90 transition-colors"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {Icon && (
          <span className={`h-9 w-9 rounded-xl flex items-center justify-center ${toneClass}`}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-2.5 text-2xl font-bold text-ink tabular-nums font-sans">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </motion.div>
  );
}

export function MetricTile({ label, value, badge = null, hint = null, className = '' }) {
  return (
    <div className={`rounded-xl bg-cream/75 border border-sage-200/70 px-4 py-3 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted">{label}</span>
        {badge}
      </div>
      <p className="mt-1 text-lg font-bold text-ink tabular-nums">{value}</p>
      {hint && <p className="text-[11px] text-muted mt-0.5">{hint}</p>}
    </div>
  );
}

const STATUS_STYLES = {
  COMPLETED: 'bg-sage-100 text-sage-700 border-sage-200',
  ACHIEVED: 'bg-sage-100 text-sage-700 border-sage-200',
  RESOLVED: 'bg-sage-100 text-sage-700 border-sage-200',
  SCHEDULED: 'bg-sage-50 text-sage-700 border-sage-200',
  PLANNED: 'bg-sage-50 text-ink border-sage-200',
  IN_PROGRESS: 'bg-lavender-100 text-ink border-lavender-200',
  RESCHEDULED: 'bg-peach-100 text-ink border-peach-200',
  ACTIVE: 'bg-peach-100 text-ink border-peach-200',
  OVERDUE: 'bg-red-50 text-red-700 border-red-200',
  CANCELLED: 'bg-gray-100 text-gray-600 border-gray-200',
};

export function StatusBadge({ status, label }) {
  const normalized = String(status || '').toUpperCase();
  const classes = STATUS_STYLES[normalized] || 'bg-sage-50 text-ink border-sage-200';
  const text =
    label ||
    normalized
      .toLowerCase()
      .split('_')
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
      .join(' ');
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${classes}`}
    >
      {text}
    </span>
  );
}

export function AlertBanner({ type = 'error', message }) {
  if (!message) return null;
  const isSuccess = type === 'success';
  const isInfo = type === 'info';
  const styles = isSuccess
    ? 'border-sage-200 bg-sage-50 text-sage-800'
    : isInfo
      ? 'border-sage-200 bg-white text-muted'
      : 'border-red-200 bg-red-50 text-red-700';
  const Icon = isSuccess ? CheckCircle2 : isInfo ? Info : AlertCircle;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      role={isSuccess || isInfo ? 'status' : 'alert'}
      className={`rounded-xl border px-4 py-3 text-sm flex items-start gap-2.5 ${styles}`}
    >
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <span>{message}</span>
    </motion.div>
  );
}

export function SkeletonBlock({ className = 'h-4 w-full' }) {
  return <div aria-hidden="true" className={`rounded-lg tw-skeleton ${className}`} />;
}

export function SkeletonDashboard() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white border border-sage-200/80 p-5 space-y-3"
          >
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-7 w-28" />
            <SkeletonBlock className="h-3 w-36" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-sage-200/80 p-6 space-y-4">
          <SkeletonBlock className="h-5 w-44" />
          <SkeletonBlock className="h-48 w-full rounded-xl" />
        </div>
        <div className="rounded-2xl bg-white border border-sage-200/80 p-6 space-y-4">
          <SkeletonBlock className="h-5 w-44" />
          <SkeletonBlock className="h-48 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function LoadingCard({ message = 'Loading...', variant = 'cards' }) {
  if (variant === 'dashboard') {
    return (
      <div className="space-y-2">
        <p className="sr-only">{message}</p>
        <SkeletonDashboard />
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      className="rounded-2xl bg-white/95 border border-sage-200/80 p-6 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted">{message}</span>
        <SkeletonBlock className="h-3 w-20" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SkeletonBlock className="h-20 w-full rounded-xl" />
        <SkeletonBlock className="h-20 w-full rounded-xl" />
        <SkeletonBlock className="h-20 w-full rounded-xl" />
      </div>
      <SkeletonBlock className="h-32 w-full rounded-xl" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl bg-white/95 border border-dashed border-sage-300/80 p-8 sm:p-10 text-center shadow-xs"
    >
      {Icon && (
        <div className="mx-auto h-12 w-12 rounded-2xl bg-sage-100 text-sage-700 flex items-center justify-center mb-3.5">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1.5 text-sm text-muted max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function FilterToolbar({
  searchValue = '',
  onSearchChange = null,
  searchPlaceholder = 'Search records...',
  children = null,
  rightSlot = null,
}) {
  return (
    <CardSurface className="p-4 flex flex-col md:flex-row md:items-center gap-3">
      {onSearchChange && (
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-xl border border-sage-200 bg-cream/40 pl-9 pr-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:bg-white focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
        </div>
      )}
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
      {rightSlot && <div className="md:ml-auto flex items-center gap-2">{rightSlot}</div>}
    </CardSurface>
  );
}

export function TabNav({ tabs, activeTab, onChange }) {
  return (
    <div
      role="tablist"
      className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-sage-100/80 p-1 border border-sage-200/70"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              isActive ? 'text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="tw-tab-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-white shadow-xs"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function DataTable({ columns, rows, rowKey = (r, i) => r.id ?? i, emptyMessage = 'No records found.' }) {
  if (!rows || rows.length === 0) {
    return <p className="text-sm text-muted py-6 text-center">{emptyMessage}</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-sage-200 text-xs font-semibold uppercase tracking-wide text-muted">
            {columns.map((col) => (
              <th key={col.key} className={`py-2.5 px-3 ${col.align === 'right' ? 'text-right' : ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-sage-100">
          {rows.map((row, idx) => (
            <tr key={rowKey(row, idx)} className="hover:bg-sage-50/50 transition-colors">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3 px-3 text-ink ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ModalDialog({ isOpen, title, subtitle, onClose, maxWidth = 'max-w-lg', children }) {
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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full ${maxWidth} rounded-2xl bg-white border border-sage-200 p-6 shadow-xl my-auto`}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
                {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-sage-50 cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DrawerPanel({ isOpen, title, subtitle = null, onClose, children }) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md bg-white h-full border-l border-sage-200 p-6 shadow-2xl flex flex-col overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-sage-100">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
                {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-sage-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 pt-4">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  busy = false,
  onCancel,
  onConfirm,
}) {
  return (
    <ModalDialog isOpen={isOpen} title={title} onClose={onCancel} maxWidth="max-w-md">
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="rounded-xl border border-sage-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sage-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
        >
          {busy ? 'Working...' : confirmLabel}
        </button>
      </div>
    </ModalDialog>
  );
}
