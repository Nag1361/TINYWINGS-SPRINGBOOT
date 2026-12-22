import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import {
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';

function targetRouteForType(type) {
  if (type === 'VACCINATION_DUE' || type === 'VACCINATION_OVERDUE') return '/vaccinations';
  if (type === 'UPCOMING_APPOINTMENT' || type === 'APPOINTMENT_REMINDER') return '/appointments';
  if (type === 'MILESTONE_REMINDER') return '/milestones';
  return '/notifications';
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  const refreshUnread = useCallback(async () => {
    try {
      const count = await getUnreadNotificationCount();
      setUnreadCount(count);
    } catch {
      // Ignore transient unread count failure in header
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initCount() {
      try {
        const count = await getUnreadNotificationCount();
        if (active) setUnreadCount(count);
      } catch {
        // Ignore
      }
    }
    initCount();

    function handleUpdate() {
      refreshUnread();
    }
    window.addEventListener('tw:notifications-changed', handleUpdate);
    return () => {
      active = false;
      window.removeEventListener('tw:notifications-changed', handleUpdate);
    };
  }, [refreshUnread]);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  async function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoading(true);
      try {
        const list = await listNotifications(false);
        setItems(list.slice(0, 6));
        setUnreadCount(list.filter((n) => !n.read).length);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }
  }

  async function handleMarkRead(id) {
    await markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  async function handleMarkAll() {
    await markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={open}
        className="relative p-2 rounded-xl border border-sage-200/80 bg-white text-ink hover:bg-sage-50 cursor-pointer"
      >
        <Bell className="h-4 w-4 text-sage-700" />
        {unreadCount > 0 && (
          <span
            data-testid="unread-badge"
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Recent notifications"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-sage-200 shadow-lg z-40 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-sage-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-ink">Reminders &amp; Alerts</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-sage-600 hover:text-sage-700 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-sage-100">
            {loading ? (
              <p className="p-4 text-xs text-muted">Checking reminders...</p>
            ) : items.length === 0 ? (
              <p className="p-5 text-xs text-muted text-center">No notifications right now.</p>
            ) : (
              items.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 text-xs space-y-1 ${n.read ? 'bg-white' : 'bg-sage-50/70'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={targetRouteForType(n.type)}
                      onClick={() => setOpen(false)}
                      className="font-semibold text-ink hover:text-sage-700"
                    >
                      {n.title}
                    </Link>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(n.id)}
                        aria-label={`Mark ${n.title} as read`}
                        className="p-1 rounded-md text-sage-700 hover:bg-sage-100 shrink-0 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-muted">{n.message}</p>
                </div>
              ))
            )}
          </div>

          <div className="px-4 py-2.5 bg-sage-50/70 border-t border-sage-100 text-center">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-sage-700 hover:underline"
            >
              Open Notification Centre
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
