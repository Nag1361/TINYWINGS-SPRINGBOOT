import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Baby,
  Bell,
  Download,
  KeyRound,
  LogOut,
  Save,
  Shield,
  Sliders,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { PageTransition } from '../components/motion';
import {
  AlertBanner,
  LoadingCard,
  ModalDialog,
  PageHeader,
} from '../components/ui';
import { useAuth } from '../context/useAuth';
import { useBaby } from '../context/useBaby';
import api, { extractApiError } from '../services/api';
import { notifyRemindersChanged } from '../services/notificationService';
import {
  deleteUserAccount,
  exportAccountData,
  getSettingsPreferences,
  updateSettingsPreferences,
} from '../services/settingsService';

const COMMON_TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Australia/Sydney',
];

export default function SettingsPage() {
  const { updateUserSummary, clearSession, logout } = useAuth();
  const { babies } = useBaby();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [profile, setProfile] = useState({
    email: '',
    fullName: '',
    phone: '',
    relationshipToChild: '',
  });
  const [profileAlert, setProfileAlert] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [prefs, setPrefs] = useState({
    preferredUnits: 'METRIC',
    timezone: 'UTC',
    aiConsentGiven: false,
    vaccinationRemindersEnabled: true,
    appointmentRemindersEnabled: true,
    milestoneRemindersEnabled: true,
    reminderLeadDays: 3,
  });
  const [prefsAlert, setPrefsAlert] = useState({ type: '', text: '' });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordAlert, setPasswordAlert] = useState({ type: '', text: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [exportAlert, setExportAlert] = useState({ type: '', text: '' });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const [profileRes, prefsData] = await Promise.all([
          api.get('/parents/profile'),
          getSettingsPreferences(),
        ]);
        if (cancelled) return;
        const p = profileRes.data?.data;
        if (p) {
          setProfile({
            email: p.email || '',
            fullName: p.fullName || '',
            phone: p.phone || '',
            relationshipToChild: p.relationshipToChild || '',
          });
        }
        if (prefsData) {
          setPrefs({
            preferredUnits: prefsData.preferredUnits || 'METRIC',
            timezone: prefsData.timezone || 'UTC',
            aiConsentGiven: Boolean(prefsData.aiConsentGiven),
            vaccinationRemindersEnabled: Boolean(prefsData.vaccinationRemindersEnabled),
            appointmentRemindersEnabled: Boolean(prefsData.appointmentRemindersEnabled),
            milestoneRemindersEnabled: Boolean(prefsData.milestoneRemindersEnabled),
            reminderLeadDays: prefsData.reminderLeadDays ?? 3,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(extractApiError(err, 'Could not load account settings.'));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setProfileAlert({ type: '', text: '' });
    if (profile.fullName.trim().length < 2) {
      setProfileAlert({ type: 'error', text: 'Full name must be at least 2 characters.' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.put('/parents/profile', {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim() || null,
        relationshipToChild: profile.relationshipToChild.trim() || null,
        preferredUnits: prefs.preferredUnits,
        timezone: prefs.timezone,
        aiConsentGiven: prefs.aiConsentGiven,
      });
      const updated = res.data?.data;
      if (updated) {
        updateUserSummary({ fullName: updated.fullName });
      }
      setProfileAlert({ type: 'success', text: 'Personal details updated.' });
    } catch (err) {
      setProfileAlert({ type: 'error', text: extractApiError(err, 'Could not save personal details.') });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSavePreferences(e) {
    e.preventDefault();
    setPrefsAlert({ type: '', text: '' });
    setSavingPrefs(true);
    try {
      const updated = await updateSettingsPreferences({
        preferredUnits: prefs.preferredUnits,
        timezone: prefs.timezone.trim() || 'UTC',
        aiConsentGiven: Boolean(prefs.aiConsentGiven),
        vaccinationRemindersEnabled: Boolean(prefs.vaccinationRemindersEnabled),
        appointmentRemindersEnabled: Boolean(prefs.appointmentRemindersEnabled),
        milestoneRemindersEnabled: Boolean(prefs.milestoneRemindersEnabled),
        reminderLeadDays: Number(prefs.reminderLeadDays),
      });
      updateUserSummary({
        preferredUnits: updated.preferredUnits,
        timezone: updated.timezone,
        aiConsentGiven: updated.aiConsentGiven,
      });
      notifyRemindersChanged();
      setPrefsAlert({ type: 'success', text: 'Preferences & privacy choices saved.' });
    } catch (err) {
      setPrefsAlert({ type: 'error', text: extractApiError(err, 'Could not update preferences.') });
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordAlert({ type: '', text: '' });
    if (!currentPassword || newPassword.length < 8) {
      setPasswordAlert({
        type: 'error',
        text: 'Enter your current password and a new password of at least 8 characters.',
      });
      return;
    }
    setSavingPassword(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      clearSession();
      navigate('/login', { replace: true });
    } catch (err) {
      setPasswordAlert({ type: 'error', text: extractApiError(err, 'Could not update password.') });
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleExportData() {
    setExporting(true);
    setExportAlert({ type: '', text: '' });
    try {
      const bundle = await exportAccountData();
      const json = JSON.stringify(bundle, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'tiny-wings-data-export.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setExportAlert({ type: 'success', text: 'Personal data export downloaded as JSON.' });
    } catch (err) {
      setExportAlert({ type: 'error', text: extractApiError(err, 'Could not export account data.') });
    } finally {
      setExporting(false);
    }
  }

  async function handleDeleteAccount(e) {
    e.preventDefault();
    setDeleteError('');
    if (!deletePassword || deleteConfirmation.trim() !== 'DELETE MY ACCOUNT') {
      setDeleteError('Enter your password and type DELETE MY ACCOUNT exactly to confirm.');
      return;
    }

    setDeletingAccount(true);
    try {
      await deleteUserAccount({
        currentPassword: deletePassword,
        confirmation: deleteConfirmation.trim(),
      });
      clearSession();
      navigate('/login', { replace: true });
    } catch (err) {
      setDeleteError(extractApiError(err, 'Could not delete account.'));
    } finally {
      setDeletingAccount(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  if (loading) {
    return <LoadingCard message="Loading account settings..." />;
  }

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        title="Account Settings & Privacy"
        subtitle="Manage your profile, notification & measurement preferences, AI consent, and data controls."
        action={
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-sage-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sage-50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        }
      />

      {loadError && <AlertBanner type="error" message={loadError} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-sage-600" />
            <h2 className="text-base font-semibold text-ink">Personal Information</h2>
          </div>

          {profileAlert.text && <AlertBanner type={profileAlert.type} message={profileAlert.text} />}

          <div>
            <label htmlFor="settings-email" className="block text-xs font-medium text-muted mb-1">
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              value={profile.email}
              disabled
              className="w-full rounded-xl border border-sage-200 bg-gray-50 px-3.5 py-2 text-sm text-muted"
            />
          </div>

          <div>
            <label htmlFor="settings-fullname" className="block text-xs font-medium text-muted mb-1">
              Full Name
            </label>
            <input
              id="settings-fullname"
              type="text"
              required
              value={profile.fullName}
              onChange={(e) => setProfile((prev) => ({ ...prev, fullName: e.target.value }))}
              className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="settings-phone" className="block text-xs font-medium text-muted mb-1">
                Phone
              </label>
              <input
                id="settings-phone"
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
              />
            </div>
            <div>
              <label htmlFor="settings-rel" className="block text-xs font-medium text-muted mb-1">
                Relationship
              </label>
              <input
                id="settings-rel"
                type="text"
                value={profile.relationshipToChild}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, relationshipToChild: e.target.value }))
                }
                placeholder="Mother, Father, Caregiver..."
                className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Personal Info'}
          </button>
        </form>

        <form
          onSubmit={handleSavePreferences}
          className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-sage-600" />
            <h2 className="text-base font-semibold text-ink">App, Reminder & Privacy Preferences</h2>
          </div>

          {prefsAlert.text && <AlertBanner type={prefsAlert.type} message={prefsAlert.text} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="settings-units" className="block text-xs font-medium text-muted mb-1">
                Preferred Units
              </label>
              <select
                id="settings-units"
                value={prefs.preferredUnits}
                onChange={(e) => setPrefs((prev) => ({ ...prev, preferredUnits: e.target.value }))}
                className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
              >
                <option value="METRIC">Metric (kg, cm)</option>
                <option value="IMPERIAL">Imperial (lb, in)</option>
              </select>
            </div>
            <div>
              <label htmlFor="settings-tz" className="block text-xs font-medium text-muted mb-1">
                Timezone
              </label>
              <select
                id="settings-tz"
                value={prefs.timezone}
                onChange={(e) => setPrefs((prev) => ({ ...prev, timezone: e.target.value }))}
                className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
              >
                {COMMON_TIMEZONES.includes(prefs.timezone) ? null : (
                  <option value={prefs.timezone}>{prefs.timezone}</option>
                )}
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl bg-cream/70 border border-sage-100 p-3.5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <Bell className="h-3.5 w-3.5 text-sage-600" />
              Reminder Settings
            </div>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={prefs.vaccinationRemindersEnabled}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, vaccinationRemindersEnabled: e.target.checked }))
                }
              />
              Vaccination reminders
            </label>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={prefs.appointmentRemindersEnabled}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, appointmentRemindersEnabled: e.target.checked }))
                }
              />
              Appointment reminders
            </label>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={prefs.milestoneRemindersEnabled}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, milestoneRemindersEnabled: e.target.checked }))
                }
              />
              Planned milestone reminders
            </label>
            <div className="flex items-center gap-2 pt-1">
              <label htmlFor="settings-lead-days" className="text-xs text-muted">
                Lead days before due date:
              </label>
              <input
                id="settings-lead-days"
                type="number"
                min={0}
                max={30}
                value={prefs.reminderLeadDays}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, reminderLeadDays: Number(e.target.value) }))
                }
                className="w-20 rounded-lg border border-sage-200 px-2.5 py-1 text-xs text-ink"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-sage-200 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.aiConsentGiven}
              onChange={(e) =>
                setPrefs((prev) => ({ ...prev, aiConsentGiven: e.target.checked }))
              }
              className="mt-0.5"
            />
            <span className="text-xs text-ink">
              <strong>Wings Assistant AI Context Consent:</strong> Allow optional non-identifying child age-stage
              context when explicitly toggled in a chat. Baby names, birthdates, and health records are never sent.
            </span>
          </label>

          <button
            type="submit"
            disabled={savingPrefs}
            className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-sage-600" />
            <h2 className="text-base font-semibold text-ink">Change Password</h2>
          </div>

          {passwordAlert.text && <AlertBanner type={passwordAlert.type} message={passwordAlert.text} />}

          <div>
            <label htmlFor="settings-cur-pw" className="block text-xs font-medium text-muted mb-1">
              Current Password
            </label>
            <input
              id="settings-cur-pw"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
          </div>

          <div>
            <label htmlFor="settings-new-pw" className="block text-xs font-medium text-muted mb-1">
              New Password (minimum 8 characters)
            </label>
            <input
              id="settings-new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 rounded-xl border border-sage-300 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-sage-50 disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Baby className="h-5 w-5 text-sage-600" />
              <div>
                <h2 className="text-base font-semibold text-ink">Baby Profiles</h2>
                <p className="text-xs text-muted">
                  You currently manage {babies.length} {babies.length === 1 ? 'baby profile' : 'baby profiles'}.
                </p>
              </div>
            </div>
            <Link
              to="/babies"
              className="rounded-xl border border-sage-200 px-3.5 py-2 text-xs font-semibold text-sage-700 hover:bg-sage-50"
            >
              Manage Babies
            </Link>
          </div>

          <div className="border-t border-sage-100 pt-4 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-sage-600" />
              <h2 className="text-base font-semibold text-ink">Privacy & Personal Data Export</h2>
            </div>
            <p className="text-xs text-muted">
              Download a structured JSON copy of your parent profile, babies, growth, vaccinations,
              milestones, daily activities, health records, appointments, memory metadata, notifications,
              and assistant conversations. Uploaded photos stay private behind authenticated API routes.
            </p>
            {exportAlert.text && <AlertBanner type={exportAlert.type} message={exportAlert.text} />}
            <button
              type="button"
              onClick={handleExportData}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-xl border border-sage-300 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-sage-50 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              {exporting ? 'Preparing Export...' : 'Download Personal Data (JSON)'}
            </button>
          </div>

          <div className="border-t border-red-100 pt-4 space-y-2">
            <h3 className="text-sm font-semibold text-red-700">Danger Zone</h3>
            <p className="text-xs text-muted">
              Permanently deletes your account, babies, health records, memories, and uploaded images.
              This action cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => {
                setDeleteError('');
                setDeletePassword('');
                setDeleteConfirmation('');
                setDeleteModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete Account
            </button>
          </div>
        </div>
      </div>

      <ModalDialog
        isOpen={deleteModalOpen}
        title="Permanently Delete Account"
        onClose={() => !deletingAccount && setDeleteModalOpen(false)}
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <p className="text-sm text-muted">
            All baby profiles, growth records, vaccinations, memories, photos, and settings will be
            permanently erased. Enter your current password and type{' '}
            <strong className="text-ink">DELETE MY ACCOUNT</strong> to confirm.
          </p>

          {deleteError && <AlertBanner type="error" message={deleteError} />}

          <div>
            <label htmlFor="delete-account-pw" className="block text-xs font-medium text-muted mb-1">
              Confirm Current Password
            </label>
            <input
              id="delete-account-pw"
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-red-300"
            />
          </div>

          <div>
            <label htmlFor="delete-account-confirm" className="block text-xs font-medium text-muted mb-1">
              Type DELETE MY ACCOUNT
            </label>
            <input
              id="delete-account-confirm"
              type="text"
              required
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="DELETE MY ACCOUNT"
              className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-red-300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={deletingAccount}
              onClick={() => setDeleteModalOpen(false)}
              className="rounded-xl border border-sage-200 px-4 py-2 text-sm font-medium text-ink hover:bg-sage-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={deletingAccount}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {deletingAccount ? 'Deleting...' : 'Permanently Delete'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </PageTransition>
  );
}
