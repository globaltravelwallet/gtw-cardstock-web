import { createFileRoute, Link } from '@tanstack/react-router';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Badge, StatusPill } from '@/components/ui/StatusPill';
import { useOrders } from '@/lib/queries';
import { formatDateTime, num } from '@/lib/format';

export const Route = createFileRoute('/_app/ops/orders')({ component: OrdersPage });

function OrdersPage() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  const orders = useOrders(page);

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Cards ordered from Onafriq and personalised by SecureID. Give SecureID the batch numbers to print on each pack."
        actions={
          <Link to="/ops/new-order" className="inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold bg-v2-golden-300 text-secondary hover:bg-primary-dark">
            New order
          </Link>
        }
      />
      <Card>
        {orders.isPending ? (
          <Spinner />
        ) : orders.isError ? (
          <ErrorState error={orders.error} onRetry={() => orders.refetch()} />
        ) : orders.data.items.length === 0 ? (
          <EmptyState title="No orders yet" />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {orders.data.items.map(o => (
              <li key={o.id} className="py-3">
                <button className="w-full flex items-center gap-3 text-left" onClick={() => setOpen(open === o.id ? null : o.id)}>
                  {open === o.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  <div className="flex-1">
                    <p className="font-medium">
                      {o.reference} {o.trigger === 'THRESHOLD' && <Badge tone="warning">From alerts</Badge>}
                    </p>
                    <p className="text-xs text-v2-text-subtitle">
                      {num(o.quantity)} cards to {o.batches.length} location{o.batches.length === 1 ? '' : 's'} · {formatDateTime(o.createdAt)}
                    </p>
                  </div>
                  <StatusPill status={o.status} />
                </button>
                {open === o.id && (
                  <div className="mt-3 ml-7 border border-v2-border-200 rounded-xl divide-y divide-v2-border-200">
                    {o.notes && <p className="px-4 py-2 text-sm text-v2-text-subtitle">{o.notes}</p>}
                    {o.batches.map(b => (
                      <div key={b.id} className="px-4 py-2 flex items-center justify-between gap-3 text-sm">
                        <span className="font-mono">{b.batchNumber}</span>
                        <span className="flex-1">{b.location?.name}</span>
                        <span>{num(b.quantity)}</span>
                        <StatusPill status={b.status} />
                      </div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {orders.data && <Pagination page={page} limit={orders.data.limit} total={orders.data.total} onPage={setPage} />}
      </Card>
    </>
  );
}
