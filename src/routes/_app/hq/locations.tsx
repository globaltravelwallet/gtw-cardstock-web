import { createFileRoute } from '@tanstack/react-router';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/StatusPill';
import { useLocationsOverview } from '@/lib/queries';
import { formatDate, LOCATION_TYPE_LABEL, num } from '@/lib/format';

export const Route = createFileRoute('/_app/hq/locations')({ component: LocationsOverviewPage });

function LocationsOverviewPage() {
  const rows = useLocationsOverview();
  return (
    <>
      <PageHeader title="Stock by location" subtitle="On hand = last daily count plus batches received since." />
      <Card className="overflow-x-auto p-0 md:p-0">
        {rows.isPending ? (
          <div className="p-6">
            <Spinner />
          </div>
        ) : rows.isError ? (
          <div className="p-6">
            <ErrorState error={rows.error} onRetry={() => rows.refetch()} />
          </div>
        ) : rows.data.length === 0 ? (
          <EmptyState title="No locations yet" />
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-v2-text-subtitle border-b border-v2-border-200">
              <tr>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium text-right">On hand</th>
                <th className="px-4 py-3 font-medium text-right">On the way</th>
                <th className="px-4 py-3 font-medium text-right">Issued in 7 days</th>
                <th className="px-4 py-3 font-medium text-right">Minimum</th>
                <th className="px-4 py-3 font-medium">Last count</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-v2-border-200">
              {rows.data.map(r => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.name}</p>
                    <p className="text-xs text-v2-text-subtitle">
                      {LOCATION_TYPE_LABEL[r.type]} · {r.code}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{num(r.position)}</td>
                  <td className="px-4 py-3 text-right">{num(r.pipeline)}</td>
                  <td className="px-4 py-3 text-right">
                    {r.issuedLast7Days == null ? '—' : num(r.issuedLast7Days)}
                    <p className="text-xs text-v2-text-subtitle">{r.daysReported ?? 0} of 7 days reported</p>
                  </td>
                  <td className="px-4 py-3 text-right">{r.minStock === null ? '—' : num(r.minStock)}</td>
                  <td className="px-4 py-3">{formatDate(r.latestReportDate)}</td>
                  <td className="px-4 py-3 space-x-1">
                    {r.low && <Badge tone="danger">Low</Badge>}
                    {r.reportedToday ? <Badge tone="success">Counted today</Badge> : <Badge tone="warning">No count today</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}
