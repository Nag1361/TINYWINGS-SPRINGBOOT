import { useEffect, useState } from 'react';
import { PageTransition } from '../../components/motion';
import { AlertBanner, DataTable, FilterToolbar, LoadingCard, PageHeader } from '../../components/ui';
import { extractApiError } from '../../services/api';
import { getAdminAuditLogs } from '../../services/adminService';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const rows = await getAdminAuditLogs();
        if (active) setLogs(rows);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Could not load administrative audit logs.'));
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
    return <LoadingCard message="Loading audit logs..." />;
  }

  const filtered = logs.filter((entry) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.action?.toLowerCase().includes(q) ||
      entry.entityType?.toLowerCase().includes(q) ||
      entry.summary?.toLowerCase().includes(q)
    );
  });

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="Administrative Audit Logs"
        subtitle="Chronological trace of administrative actions across the platform."
      />

      {error && <AlertBanner type="error" message={error} />}

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter by action, entity, or summary..."
      />

      <DataTable
        columns={[
          { key: 'action', header: 'Action' },
          { key: 'entityType', header: 'Entity' },
          {
            key: 'adminUserId',
            header: 'Admin ID',
            render: (row) => <span className="tabular-nums">#{row.adminUserId}</span>,
          },
          { key: 'summary', header: 'Summary' },
          {
            key: 'createdAt',
            header: 'Timestamp',
            render: (row) => (
              <span className="text-xs text-muted tabular-nums">
                {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}
              </span>
            ),
          },
        ]}
        rows={filtered}
        emptyMessage="No administrative audit events recorded yet."
      />
    </PageTransition>
  );
}
