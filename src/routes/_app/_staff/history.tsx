import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Badge, StatusPill } from '@/components/ui/StatusPill';
import { useEodHistory, useMyBatches } from '@/lib/queries';
import { formatDate, formatDateTime, num } from '@/lib/format';

export const Route = createFileRoute('/_app/_staff/history')({ component: HistoryPage });

function HistoryPage() {
  const [tab, setTab] = useState<'counts' | 'batches'>('counts');
  const [page, setPage] = useState(1);
  const counts = useEodHistory(page);
  const batches = useMyBatches(page);
  const active = tab === 'counts' ? counts : batches;
  const switchTo = (t: typeof tab) => {
    setTab(t);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="History" />
      <div className="inline-flex bg-white border border-v2-border-200 rounded-full p-1 mb-4">
        {(['counts', 'batches'] as const).map(t => (
          <button key={t} onClick={() => switchTo(t)} className={`px-4 py-2 rounded-full text-sm font-medium ${tab === t ? 'bg-v2-golden-300' : 'text-v2-text-subtitle'}`}>
            {t === 'counts' ? 'Daily counts' : 'Batches'}
          </button>
        ))}
      </div>
      <Card>
        {active.isPending ? (
          <Spinner />
        ) : active.isError ? (
          <ErrorState error={active.error} onRetry={() => active.refetch()} />
        ) : tab === 'counts' ? (
          counts.data!.items.length === 0 ? (
            <EmptyState title="No counts yet" />
          ) : (
            <ul className="divide-y divide-v2-border-200">
              {counts.data!.items.map(r => (
                <li key={r.reportDate} className="py-3 flex justify-between gap-3">
                  <div>
                    <p className="font-medium">{formatDate(r.reportDate)}</p>
                    <p className="text-xs text-v2-text-subtitle">
                      Issued {r.issuedToday ?? '—'} · damaged {r.damaged ?? '—'}
                    </p>
                  </div>
                  <p className="font-semibold">{num(r.closingCount)}</p>
                </li>
              ))}
            </ul>
          )
        ) : batches.data!.items.length === 0 ? (
          <EmptyState title="No batches yet" />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {batches.data!.items.map(b => (
              <li key={b.id} className="py-3 flex justify-between gap-3">
                <div>
                  <p className="font-medium">{b.batchNumber}</p>
                  <p className="text-xs text-v2-text-subtitle">
                    {b.receivedAt ? `${num(b.receivedQuantity ?? 0)} of ${num(b.quantity)} received ${formatDateTime(b.receivedAt)}` : `${num(b.quantity)} cards`}
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  {b.discrepancyNote && <Badge tone="danger">Difference</Badge>}
                  <StatusPill status={b.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
        {active.data && <Pagination page={page} limit={active.data.limit} total={active.data.total} onPage={setPage} />}
      </Card>
    </>
  );
}
