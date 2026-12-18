import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/StatusPill';
import { useShipments } from '@/lib/queries';
import { formatDateTime, num } from '@/lib/format';

export const Route = createFileRoute('/_app/hq/shipments')({ component: ShipmentsPage });

function ShipmentsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'IN_TRANSIT' | 'IN_COUNTRY'>('IN_TRANSIT');
  const [input, setInput] = useState('');
  const shipments = useShipments(tab);

  const open = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim()) navigate({ to: '/hq/check-in', search: { shipment: input.trim() } });
  };

  return (
    <>
      <PageHeader title="Shipments" subtitle="Shipments from SecureID to Zenith Bank Ghana Head Office." />
      <Card className="mb-4">
        <form onSubmit={open} className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <TextField label="Shipment number" className="flex-1" value={input} onChange={e => setInput(e.target.value)} />
          <Button type="submit" disabled={!input.trim()}>
            Open shipment
          </Button>
        </form>
      </Card>
      <div className="inline-flex bg-white border border-v2-border-200 rounded-full p-1 mb-4">
        {(['IN_TRANSIT', 'IN_COUNTRY'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-sm font-medium ${tab === t ? 'bg-v2-golden-300' : 'text-v2-text-subtitle'}`}>
            {t === 'IN_TRANSIT' ? 'On the way' : 'Checked in'}
          </button>
        ))}
      </div>
      <Card>
        {shipments.isPending ? (
          <Spinner />
        ) : shipments.isError ? (
          <ErrorState error={shipments.error} onRetry={() => shipments.refetch()} />
        ) : shipments.data.length === 0 ? (
          <EmptyState title={tab === 'IN_TRANSIT' ? 'No shipments on the way' : 'No shipments checked in yet'} />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {shipments.data.map(s => (
              <li key={s.id}>
                <Link to="/hq/check-in" search={{ shipment: s.shipmentNumber }} className="py-3 flex items-center justify-between gap-3 hover:bg-v2-bg-dashboard -mx-2 px-2 rounded-xl">
                  <div>
                    <p className="font-medium">{s.shipmentNumber}</p>
                    <p className="text-xs text-v2-text-subtitle">
                      {num(s.cardCount)} cards in {s.batchCount} batch{s.batchCount === 1 ? '' : 'es'} · dispatched {formatDateTime(s.dispatchedAt)}
                      {s.carrier ? ` · ${s.carrier}` : ''}
                    </p>
                  </div>
                  {s.inCountryAt ? <Badge tone="success">In country</Badge> : <Badge tone="warning">On the way</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
