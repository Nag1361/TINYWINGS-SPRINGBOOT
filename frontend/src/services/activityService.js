import api from './api';

export async function listActivities(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/activities`, { params });
  return res.data?.data || [];
}

export async function getActivitySummary(babyId, date) {
  const res = await api.get(`/babies/${babyId}/activities/summary`, {
    params: date ? { date } : {},
  });
  return res.data?.data || null;
}

export async function createActivity(babyId, payload) {
  const res = await api.post(`/babies/${babyId}/activities`, payload);
  return res.data?.data;
}

export async function updateActivity(babyId, id, payload) {
  const res = await api.put(`/babies/${babyId}/activities/${id}`, payload);
  return res.data?.data;
}

export async function deleteActivity(babyId, id) {
  await api.delete(`/babies/${babyId}/activities/${id}`);
}
