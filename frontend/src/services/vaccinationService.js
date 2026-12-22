import api from './api';
import { notifyRemindersChanged } from './notificationService';

export async function listVaccinations(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/vaccinations`, { params });
  return res.data?.data || [];
}

export async function getVaccinationSummary(babyId) {
  const res = await api.get(`/babies/${babyId}/vaccinations/summary`);
  return res.data?.data || null;
}

export async function createVaccination(babyId, payload) {
  const res = await api.post(`/babies/${babyId}/vaccinations`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function updateVaccination(babyId, id, payload) {
  const res = await api.put(`/babies/${babyId}/vaccinations/${id}`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function updateVaccinationStatus(babyId, id, payload) {
  const res = await api.patch(`/babies/${babyId}/vaccinations/${id}/status`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function deleteVaccination(babyId, id) {
  await api.delete(`/babies/${babyId}/vaccinations/${id}`);
  notifyRemindersChanged();
}
