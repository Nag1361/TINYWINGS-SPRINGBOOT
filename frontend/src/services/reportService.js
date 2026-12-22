import api from './api';

export async function getComprehensiveReport(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/reports/comprehensive`, { params });
  return res.data?.data;
}

export async function getOverviewReport(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/reports/overview`, { params });
  return res.data?.data;
}

export async function downloadReportCsv(babyId, params = {}) {
  const res = await api.get(`/babies/${babyId}/reports/export/csv`, {
    params,
    responseType: 'blob',
  });
  return res.data;
}
