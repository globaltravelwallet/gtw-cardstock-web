import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/Fields';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Badge } from '@/components/ui/StatusPill';
import { useToast } from '@/components/ui/Toast';
import { useAcknowledgeAlert, useAlerts } from '@/lib/queries';
import { ALERT_LABEL, formatDate, num } from '@/lib/format';
import type { AlertStatus, AlertView } from '@/lib/types';

export const Route = createFileRoute('/_app/ops/alerts')({ component: AlertsPage });

function describe(a: AlertView): string {
  const p = a.payload as Record<string, number | string | null>;
  switch (a.type) {
    case 'LOW_STOCK':
      return `${num(Number(p.position))} on hand + ${num(Number(p.pipeline))} on the way, minimum ${num(Number(p.minStock))}. Suggested order: ${num(Number(p.suggestedQuantity))}.`;
    case 'MISSING_EOD':
      return `No count submitted for ${formatDate(String(p.reportDate))}.`;
    case 'DISCREPANCY':
      return `Batch ${p.batchNumber}: ${p.received} received of ${p.expected}. "${p.note}"`;
    case 'HQ_SKIPPED':
      return `Batch ${p.batchNumber} was confirmed before HQ checked its shipment in.`;
  }
}

function AlertsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [status, setStatus] = useState<AlertStatus | ''>('OPEN');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const alerts = useAlerts({ status: status || undefined, page });
  const acknowledge = useAcknowledgeAlert();
  const toggle = (id: number) => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));

  return (
    <>
      <PageHeader
        title="Alerts"
        subtitle="Raised every evening at 20:00 Accra time, and immediately for discrepancies."
        actions={
          <Button disabled={selected.length === 0} onClick={() => navigate({ to: '/ops/new-order', search: { alertIds: selected.join(',') } })}>
            Order for selected ({selected.length})
          </Button>
        }
      />
      <Card className="mb-4">
        <SelectField
          label="Show"
          className="sm:w-56"
          value={status}
          onChange={e => {
            setStatus(e.target.value as AlertStatus | '');
            setPage(1);
            setSelected([]);
          }}
        >
          <option value="OPEN">Open</option>
          <option value="ACKNOWLEDGED">Acknowledged</option>
          <option value="ORDERED">Ordered</option>
          <option value="">All</option>
        </SelectField>
      </Card>
      <Card>
        {alerts.isPending ? (
          <Spinner />
        ) : alerts.isError ? (
          <ErrorState error={alerts.error} onRetry={() => alerts.refetch()} />
        ) : alerts.data.items.length === 0 ? (
          <EmptyState title="No alerts" />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {alerts.data.items.map(a => (
              <li key={a.id} className="py-3 flex items-start gap-3">
                {a.type === 'LOW_STOCK' && a.status !== 'ORDERED' ? (
                  <input type="checkbox" aria-label={`Select ${a.location?.name}`} className="mt-1 accent-alt-primary" checked={selected.includes(a.id)} onChange={() => toggle(a.id)} />
                ) : (
                  <span className="w-4" />
                )}
                <div className="flex-1">
                  <p className="font-medium">
                    {a.location?.name ?? 'Unknown location'}{' '}
                    <Badge tone={a.type === 'LOW_STOCK' || a.type === 'DISCREPANCY' ? 'danger' : 'warning'}>{ALERT_LABEL[a.type]}</Badge>{' '}
                    {a.status !== 'OPEN' && <Badge tone="neutral">{a.status === 'ORDERED' ? 'Ordered' : 'Acknowledged'}</Badge>}
                  </p>
                  <p className="text-sm text-v2-text-subtitle">{describe(a)}</p>
                  <p className="text-xs text-v2-neutral-400 mt-1">{formatDate(a.alertDate)}</p>
                </div>
                {a.status === 'OPEN' && (
                  <Button
                    variant="ghost"
                    onClick={() =>
                      acknowledge.mutate(a.id, { onError: error => toast({ tone: 'error', title: 'Not updated', message: error.message }) })
                    }
                  >
                    Acknowledge
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {alerts.data && <Pagination page={page} limit={alerts.data.limit} total={alerts.data.total} onPage={setPage} />}
      </Card>
    </>
  );
}
