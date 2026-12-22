import api from './api';

export async function listHealthRecords(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/health-records`, { params });
  return res.data?.data || [];
}

export async function createHealthRecord(babyId, payload) {
  const res = await api.post(`/babies/${babyId}/health-records`, payload);
  return res.data?.data;
}

export async function updateHealthRecord(babyId, id, payload) {
  const res = await api.put(`/babies/${babyId}/health-records/${id}`, payload);
  return res.data?.data;
}

export async function deleteHealthRecord(babyId, id) {
  await api.delete(`/babies/${babyId}/health-records/${id}`);
}
