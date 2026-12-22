import api from './api';

export function notifyRemindersChanged() {
  window.dispatchEvent(new Event('tw:notifications-changed'));
}

export async function listNotifications(unreadOnly = false) {
  const res = await api.get('/notifications', { params: { unreadOnly } });
  return res.data?.data || [];
}

export async function getUnreadNotificationCount() {
  const res = await api.get('/notifications/unread-count');
  return res.data?.data?.unreadCount ?? 0;
}

export async function markNotificationRead(id) {
  const res = await api.patch(`/notifications/${id}/read`);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function markAllNotificationsRead() {
  await api.patch('/notifications/read-all');
  notifyRemindersChanged();
}

export async function deleteNotification(id) {
  await api.delete(`/notifications/${id}`);
  notifyRemindersChanged();
}

export async function getNotificationPreferences() {
  const res = await api.get('/notifications/preferences');
  return res.data?.data;
}

export async function updateNotificationPreferences(payload) {
  const res = await api.put('/notifications/preferences', payload);
  notifyRemindersChanged();
  return res.data?.data;
}
