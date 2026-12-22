import api from './api';

export async function getAdminOverview() {
  const res = await api.get('/admin/overview');
  return res.data?.data;
}

export async function getAdminAuditLogs() {
  const res = await api.get('/admin/audit-logs');
  return res.data?.data || [];
}

export async function getAdminAiStats() {
  const res = await api.get('/admin/ai-stats');
  return res.data?.data;
}
