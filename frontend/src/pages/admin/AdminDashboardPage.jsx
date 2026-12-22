import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, ClipboardList, ShieldCheck, Sparkles, Store, Users } from 'lucide-react';
import { PageTransition } from '../../components/motion';
import { AlertBanner, LoadingCard, MetricTile, PageHeader } from '../../components/ui';
import { extractApiError } from '../../services/api';
import { getAdminAiStats, getAdminOverview } from '../../services/adminService';

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [aiStats, setAiStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [data, aiData] = await Promise.all([
          getAdminOverview(),
          getAdminAiStats().catch(() => null),
        ]);
        if (active) {
          setOverview(data);
          setAiStats(aiData);
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Could not load admin overview.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingCard message="Loading platform metrics..." />;
  }

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        title="Platform Administration"
        subtitle="Aggregate operational metrics and audit governance (non-PHI scope)."
        action={
          <Link
            to="/admin/audit-logs"
            className="inline-flex items-center gap-2 rounded-xl bg-[#343B59] px-4 py-2 text-xs font-semibold text-[#FFFCF7] hover:opacity-90"
          >
            <ClipboardList className="h-4 w-4" />
            View Audit Trail
          </Link>
        }
      />

      {error && <AlertBanner type="error" message={error} />}

      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricTile
            label="Total Accounts"
            value={overview.totalUsers}
            hint={`${overview.parentAccounts} parents · ${overview.adminAccounts} admins`}
            badge={<Users className="h-4 w-4 text-sage-700" />}
          />
          <MetricTile
            label="Catalog Categories"
            value={overview.totalCategories}
            hint="Product groups"
            badge={<Store className="h-4 w-4 text-sage-700" />}
          />
          <MetricTile
            label="Enabled Retailers"
            value={overview.activeRetailers}
            hint="Retailers enabled for listings"
            badge={<ShieldCheck className="h-4 w-4 text-sage-700" />}
          />
          <MetricTile
            label="Curated Items"
            value={overview.activeCuratedProducts}
            hint={`${overview.totalWishlistSaves} parent wishlist saves`}
            badge={<ClipboardList className="h-4 w-4 text-sage-700" />}
          />
        </div>
      )}

      {aiStats && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-ink flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sage-600" />
              Wings AI Assistant Operations
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                aiStats.configured
                  ? 'bg-sage-100 text-sage-800'
                  : 'bg-peach-100 text-clay-600'
              }`}
            >
              {aiStats.configured ? 'Configured & Available' : 'Not Configured / Disabled'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricTile
              label="Total AI Requests"
              value={aiStats.totalRequests}
              hint={`${aiStats.successfulRequests} succeeded`}
              badge={<Activity className="h-4 w-4 text-sage-700" />}
            />
            <MetricTile
              label="Provider Failures"
              value={aiStats.providerFailures}
              hint={`${aiStats.providerRetries} transient retries`}
              badge={<AlertTriangle className="h-4 w-4 text-clay-600" />}
            />
            <MetricTile
              label="Rate-Limit Events"
              value={aiStats.rateLimitEvents}
              hint={`Limit: ${aiStats.rateLimitPerMinute}/min per user`}
              badge={<ShieldCheck className="h-4 w-4 text-sage-700" />}
            />
            <MetricTile
              label="Urgent Flags Raised"
              value={aiStats.urgentNoticesCount}
              hint="Aggregate safety count only"
              badge={<Sparkles className="h-4 w-4 text-sage-700" />}
            />
          </div>
        </section>
      )}

      <section className="rounded-2xl bg-[#FFFCF7] border border-sage-200/80 p-6 space-y-2 shadow-2xs">
        <h2 className="font-display text-lg text-ink">Role Isolation &amp; Security Controls</h2>
        <ul className="text-xs text-muted space-y-1.5 list-disc pl-4 leading-relaxed">
          <li>Public registration always assigns the <code className="text-ink">PARENT</code> role.</li>
          <li>
            Administrator accounts authenticate with JWT role <code className="text-ink">ROLE_ADMIN</code> and
            have no <code className="text-ink">parents</code> profile row, preventing access to parent-scoped
            baby healthcare records, photographs, or AI conversations.
          </li>
          <li>AI operational metrics expose strictly aggregate counters with zero parent prompts or child data.</li>
          <li>Every catalog or configuration mutation is recorded in <code className="text-ink">admin_audit_logs</code>.</li>
        </ul>
      </section>
    </PageTransition>
  );
}
