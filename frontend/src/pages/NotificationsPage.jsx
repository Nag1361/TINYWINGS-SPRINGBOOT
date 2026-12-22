import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck, ExternalLink, Settings, Trash2 } from 'lucide-react';
import { extractApiError } from '../services/api';
import {
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';
import { PageTransition } from '../components/motion';
import {
  AlertBanner,
  EmptyState,
  LoadingCard,
  PageHeader,
  StatusBadge,
} from '../components/ui';

function linkForNotification(n) {
  switch (n.type) {
    case 'VACCINATION_DUE':
    case 'VACCINATION_OVERDUE':
      return { to: '/vaccinations', label: 'View Vaccinations' };
    case 'UPCOMING_APPOINTMENT':
    case 'APPOINTMENT_REMINDER':
      return { to: '/appointments', label: 'View Appointments' };
    case 'MILESTONE_REMINDER':
      return { to: '/milestones', label: 'View Milestones' };
    default:
      return { to: '/dashboard', label: 'Go to Dashboard' };
  }
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadNotifications = useCallback(async (currentFilter) => {
    setLoading(true);
    setError('');
    try {
      const unreadOnly = currentFilter === 'unread';
      const list = await listNotifications(unreadOnly);
      setItems(currentFilter === 'read' ? list.filter((n) => n.read) : list);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function sync() {
      try {
        const unreadOnly = filter === 'unread';
        const list = await listNotifications(unreadOnly);
        if (active) {
          setItems(filter === 'read' ? list.filter((n) => n.read) : list);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load notifications.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    sync();
    return () => {
      active = false;
    };
  }, [filter]);

  async function handleMarkRead(id) {
    setError('');
    try {
      await markNotificationRead(id);
      await loadNotifications(filter);
    } catch (err) {
      setError(extractApiError(err, 'Could not mark notification as read.'));
    }
  }

  async function handleMarkAllRead() {
    setError('');
    setSuccess('');
    try {
      await markAllNotificationsRead();
      setSuccess('All notifications marked as read.');
      await loadNotifications(filter);
    } catch (err) {
      setError(extractApiError(err, 'Could not mark all notifications as read.'));
    }
  }

  async function handleDelete(id) {
    setError('');
    setSuccess('');
    try {
      await deleteNotification(id);
      setSuccess('Notification removed.');
      await loadNotifications(filter);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete notification.'));
    }
  }

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        title="Notification Centre"
        subtitle="In-app reminders generated automatically from your upcoming vaccinations, appointments, and milestone targets."
        action={
          <div className="flex flex-wrap gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sage-700 cursor-pointer"
              >
                <CheckCheck className="h-4 w-4" />
                Mark All Read
              </button>
            )}
            <Link
              to="/settings"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-ink hover:bg-sage-50"
            >
              <Settings className="h-4 w-4 text-sage-600" />
              Preferences
            </Link>
          </div>
        }
      />

      <AlertBanner
        type="info"
        message="Reminders appear inside Tiny Wings based on your real baby schedules. External email, SMS, or push delivery is not configured."
      />
      <AlertBanner type="error" message={error} />
      <AlertBanner type="success" message={success} />

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: 'Unread' },
          { key: 'read', label: 'Read' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
              filter === tab.key
                ? 'bg-sage-600 text-white'
                : 'bg-white border border-sage-200 text-ink hover:bg-sage-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingCard message="Loading notifications..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="No reminders match this view right now."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => {
            const link = linkForNotification(n);
            return (
              <article
                key={n.id}
                className={`rounded-2xl border p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                  n.read ? 'bg-white border-sage-200/80' : 'bg-sage-50/60 border-sage-300'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">{n.title}</h2>
                    {n.babyName && (
                      <span className="text-[11px] font-medium text-sage-700 bg-sage-100 px-2.5 py-0.5 rounded-full">
                        {n.babyName}
                      </span>
                    )}
                    <StatusBadge
                      status={n.type === 'VACCINATION_OVERDUE' ? 'OVERDUE' : n.read ? 'COMPLETED' : 'SCHEDULED'}
                      label={n.read ? 'Read' : 'Unread'}
                    />
                  </div>
                  <p className="text-sm text-muted">{n.message}</p>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sage-700 hover:underline pt-1"
                  >
                    {link.label}
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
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
    </PageTransition>
  );
}
