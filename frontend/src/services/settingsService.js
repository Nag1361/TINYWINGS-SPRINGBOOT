import api from './api';

export async function getSettingsPreferences() {
  const res = await api.get('/settings/preferences');
  return res.data?.data;
}

export async function updateSettingsPreferences(payload) {
  const res = await api.put('/settings/preferences', payload);
  return res.data?.data;
}

export async function exportAccountData() {
  const res = await api.get('/settings/export-data');
  return res.data?.data;
}

export async function deleteUserAccount(payload) {
  await api.delete('/settings/account', { data: payload });
}
