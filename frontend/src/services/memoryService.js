import api from './api';

export async function listMemories(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/memories`, { params });
  return res.data?.data || [];
}

export async function createMemory(babyId, payload) {
  const res = await api.post(`/babies/${babyId}/memories`, payload);
  return res.data?.data;
}

export async function updateMemory(babyId, id, payload) {
  const res = await api.put(`/babies/${babyId}/memories/${id}`, payload);
  return res.data?.data;
}

export async function deleteMemory(babyId, id) {
  await api.delete(`/babies/${babyId}/memories/${id}`);
}

export async function uploadMemoryImage(babyId, id, file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post(`/babies/${babyId}/memories/${id}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data?.data;
}

export async function deleteMemoryImage(babyId, id) {
  const res = await api.delete(`/babies/${babyId}/memories/${id}/image`);
  return res.data?.data;
}
