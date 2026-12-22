import api from './api';

export async function getAiStatus() {
  const res = await api.get('/ai/status');
  return res.data?.data;
}

export async function listAiConversations() {
  const res = await api.get('/ai/conversations');
  return res.data?.data || [];
}

export async function createAiConversation(payload = {}) {
  const res = await api.post('/ai/conversations', payload);
  return res.data?.data;
}

export async function getAiConversation(id) {
  const res = await api.get(`/ai/conversations/${id}`);
  return res.data?.data;
}

export async function sendAiMessage(conversationId, message, options = {}) {
  const payload = { message };
  if (options.preferredLanguage) {
    payload.preferredLanguage = options.preferredLanguage;
  }
  if (options.selectedBabyId) {
    payload.selectedBabyId = options.selectedBabyId;
  }
  const res = await api.post(`/ai/conversations/${conversationId}/messages`, payload);
  return res.data?.data;
}

export async function deleteAiConversation(id) {
  await api.delete(`/ai/conversations/${id}`);
}
