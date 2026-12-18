import { createFileRoute, Link } from '@tanstack/react-router';
import { Card, StatCard } from '@/components/ui/Card';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusPill } from '@/components/ui/StatusPill';
import { useOpsOverview } from '@/lib/queries';
import { num } from '@/lib/format';
import type { BatchStatus } from '@/lib/types';

export const Route = createFileRoute('/_app/ops/')({ component: OpsOverviewPage });

const STATUSES: BatchStatus[] = ['ORDERED', 'IN_TRANSIT', 'IN_COUNTRY', 'RECEIVED'];

function OpsOverviewPage() {
  const overview = useOpsOverview();
  if (overview.isPending) return <Spinner />;
  if (overview.isError) return <ErrorState error={overview.error} onRetry={() => overview.refetch()} />;
  const o = overview.data;

  return (
    <>
      <PageHeader title="Ghana card stock" subtitle="Zenith Bank Ghana branches and Forex Bureaux" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {STATUSES.map(s => (
          <Card key={s}>
            <StatusPill status={s} />
            <p className="text-3xl font-bold mt-3">{num(o.byStatus[s].cards)}</p>
            <p className="text-xs text-v2-text-subtitle">cards in {num(o.byStatus[s].batches)} batches</p>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Link to="/ops/alerts">
          <StatCard label="Open alerts" value={num(o.openAlerts)} />
        </Link>
        <Link to="/ops/batches" search={{ discrepancy: true }}>
          <StatCard label="Open discrepancies" value={num(o.openDiscrepancies)} />
        </Link>
        <Link to="/ops/alerts">
          <StatCard label="Received before HQ check-in" value={num(o.hqSkippedOpen)} />
        </Link>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Below minimum stock</h2>
            <Link to="/ops/alerts" className="text-sm font-semibold text-blue-800">
              Order from alerts
            </Link>
          </div>
          {o.lowLocations.length === 0 ? (
            <EmptyState title="Every location is above its minimum" />
          ) : (
            <ul className="divide-y divide-v2-border-200">
              {o.lowLocations.map(l => (
                <li key={l.id} className="py-3 flex justify-between gap-3 text-sm">
                  <span className="font-medium">{l.name}</span>
                  <span className="text-v2-text-subtitle">
                    {num(l.position)} + {num(l.pipeline)} of {num(l.minStock ?? 0)} · order {num(l.suggestedQuantity)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="font-semibold mb-3">No count today</h2>
          {o.missingEodToday.length === 0 ? (
            <EmptyState title="Every location has counted today" />
          ) : (
            <ul className="divide-y divide-v2-border-200">
              {o.missingEodToday.map(l => (
                <li key={l.id} className="py-3 text-sm flex justify-between">
                  <span className="font-medium">{l.name}</span>
                  <span className="text-v2-text-subtitle">{l.code}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
