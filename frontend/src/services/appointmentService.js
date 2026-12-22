import api from './api';
import { notifyRemindersChanged } from './notificationService';

export async function listAppointments(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/appointments`, { params });
  return res.data?.data || [];
}

export async function listUpcomingAppointments(babyId) {
  const res = await api.get(`/babies/${babyId}/appointments/upcoming`);
  return res.data?.data || [];
}

export async function createAppointment(babyId, payload) {
  const res = await api.post(`/babies/${babyId}/appointments`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function updateAppointment(babyId, id, payload) {
  const res = await api.put(`/babies/${babyId}/appointments/${id}`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function updateAppointmentStatus(babyId, id, payload) {
  const res = await api.patch(`/babies/${babyId}/appointments/${id}/status`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function deleteAppointment(babyId, id) {
  await api.delete(`/babies/${babyId}/appointments/${id}`);
  notifyRemindersChanged();
}
