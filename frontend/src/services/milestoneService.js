import api from './api';
import { notifyRemindersChanged } from './notificationService';

export async function listMilestones(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/milestones`, { params });
  return res.data?.data || [];
}

export async function getMilestoneSummary(babyId) {
  const res = await api.get(`/babies/${babyId}/milestones/summary`);
  return res.data?.data || null;
}

export async function createMilestone(babyId, payload) {
  const res = await api.post(`/babies/${babyId}/milestones`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function updateMilestone(babyId, id, payload) {
  const res = await api.put(`/babies/${babyId}/milestones/${id}`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function updateMilestoneStatus(babyId, id, payload) {
  const res = await api.patch(`/babies/${babyId}/milestones/${id}/status`, payload);
  notifyRemindersChanged();
  return res.data?.data;
}

export async function deleteMilestone(babyId, id) {
  await api.delete(`/babies/${babyId}/milestones/${id}`);
  notifyRemindersChanged();
}
