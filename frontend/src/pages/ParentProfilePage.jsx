import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Save, UserCheck } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import api, { extractApiError } from '../services/api';
import { PageTransition } from '../components/motion';
import { LoadingCard, PageHeader } from '../components/ui';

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

export default function ParentProfilePage() {
  const { updateUserSummary, clearSession } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    email: '',
    fullName: '',
    phone: '',
    relationshipToChild: '',
    preferredUnits: 'METRIC',
    timezone: 'UTC',
    aiConsentGiven: false,
  });
  const [profileStatus, setProfileStatus] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState({ type: '', text: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const res = await api.get('/parents/profile');
        const data = res.data?.data;
        if (active && data) {
          setProfile({
            email: data.email || '',
            fullName: data.fullName || '',
            phone: data.phone || '',
            relationshipToChild: data.relationshipToChild || '',
            preferredUnits: data.preferredUnits || 'METRIC',
            timezone: data.timezone || 'UTC',
            aiConsentGiven: Boolean(data.aiConsentGiven),
          });
        }
      } catch (err) {
        if (active) {
          setProfileStatus({
            type: 'error',
            text: extractApiError(err, 'Could not load parent profile.'),
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileStatus({ type: '', text: '' });

    if (profile.fullName.trim().length < 2) {
      setProfileStatus({ type: 'error', text: 'Full name must be at least 2 characters.' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.put('/parents/profile', {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim() || null,
        relationshipToChild: profile.relationshipToChild.trim() || null,
        preferredUnits: profile.preferredUnits,
        timezone: profile.timezone.trim() || 'UTC',
        aiConsentGiven: profile.aiConsentGiven,
      });
      const updated = res.data?.data;
      if (updated) {
        updateUserSummary({
          fullName: updated.fullName,
          preferredUnits: updated.preferredUnits,
          timezone: updated.timezone,
          aiConsentGiven: updated.aiConsentGiven,
        });
      }
      setProfileStatus({ type: 'success', text: 'Parent profile updated successfully.' });
    } catch (err) {
      setProfileStatus({
        type: 'error',
        text: extractApiError(err, 'Failed to update parent profile.'),
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordStatus({ type: '', text: '' });

    if (!currentPassword || newPassword.length < 8) {
      setPasswordStatus({
        type: 'error',
        text: 'Enter your current password and a new password of at least 8 characters.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      clearSession();
      navigate('/login', { replace: true });
    } catch (err) {
      setPasswordStatus({
        type: 'error',
        text: extractApiError(err, 'Failed to update password.'),
      });
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return <LoadingCard message="Loading your profile..." />;
  }

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Parent Profile & Preferences"
        subtitle="Manage your contact details, measurement units, timezone, and account security."
      />

      <section className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2.5 mb-5">
          <UserCheck className="h-5 w-5 text-sage-600" />
          <h2 className="text-lg font-semibold text-ink">Parent Details</h2>
        </div>

        {profileStatus.text && (
          <div
            role="status"
            className={`mb-5 rounded-xl px-4 py-3 text-sm border ${
              profileStatus.type === 'success'
                ? 'bg-sage-50 border-sage-200 text-sage-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {profileStatus.text}
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-email" className="block text-sm font-medium text-ink mb-1.5">
              Account email
            </label>
            <input
              id="prof-email"
              type="email"
              value={profile.email}
              disabled
              className="w-full rounded-xl border border-sage-200 bg-sage-50/70 px-3.5 py-2.5 text-sm text-muted cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium text-ink mb-1.5">
              Full name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={profile.fullName}
              onChange={(e) => setProfile((prev) => ({ ...prev, fullName: e.target.value }))}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-sm font-medium text-ink mb-1.5">
              Phone number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="+1 555 0100"
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div>
            <label htmlFor="prof-rel" className="block text-sm font-medium text-ink mb-1.5">
              Relationship to child
            </label>
            <input
              id="prof-rel"
              type="text"
              value={profile.relationshipToChild}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, relationshipToChild: e.target.value }))
              }
              placeholder="Mother / Father / Guardian"
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div>
            <label htmlFor="prof-units" className="block text-sm font-medium text-ink mb-1.5">
              Preferred units
            </label>
            <select
              id="prof-units"
              value={profile.preferredUnits}
              onChange={(e) => setProfile((prev) => ({ ...prev, preferredUnits: e.target.value }))}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
            >
              <option value="METRIC">Metric (kg, cm)</option>
              <option value="IMPERIAL">Imperial (lb, in)</option>
            </select>
          </div>

          <div>
            <label htmlFor="prof-tz" className="block text-sm font-medium text-ink mb-1.5">
              Timezone
            </label>
            <select
              id="prof-tz"
              value={
                COMMON_TIMEZONES.includes(profile.timezone) ? profile.timezone : COMMON_TIMEZONES[0]
              }
              onChange={(e) => setProfile((prev) => ({ ...prev, timezone: e.target.value }))}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
            >
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="flex items-start gap-3 rounded-xl border border-sage-200/80 bg-sage-50/50 p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.aiConsentGiven}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, aiConsentGiven: e.target.checked }))
                }
                className="mt-0.5 h-4 w-4 rounded border-sage-300 text-sage-600 focus:ring-sage-500"
              />
              <span className="text-sm text-ink">
                <span className="font-medium block">AI Parenting Assistant Context Consent</span>
                <span className="text-xs text-muted">
                  Allow optional AI guidance features (when enabled) to read summarized baby
                  tracking context.
                </span>
              </span>
            </label>
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl bg-white border border-sage-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <KeyRound className="h-5 w-5 text-sage-600" />
          <div>
            <h2 className="text-lg font-semibold text-ink">Change Password</h2>
            <p className="text-xs text-muted">
              Updating your password revokes all active refresh sessions.
            </p>
          </div>
        </div>

        {passwordStatus.text && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {passwordStatus.text}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="curr-pw" className="block text-sm font-medium text-ink mb-1.5">
              Current password
            </label>
            <input
              id="curr-pw"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div>
            <label htmlFor="new-pw" className="block text-sm font-medium text-ink mb-1.5">
              New password
            </label>
            <input
              id="new-pw"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-xl border border-sage-300 bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-sage-50 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      <div className="rounded-2xl bg-sage-50/70 border border-sage-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">Privacy, Data Export &amp; Account Deletion</p>
          <p className="text-xs text-muted">
            Manage reminder preferences, download your structured JSON archive, or permanently delete your account.
          </p>
        </div>
        <Link
          to="/settings"
          className="self-start sm:self-auto rounded-xl border border-sage-300 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-sage-50"
        >
          Open Account Settings
        </Link>
      </div>
    </PageTransition>
  );
}
