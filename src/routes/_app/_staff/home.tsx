import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { CheckCircle2, ClipboardList } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Card, StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusPill } from '@/components/ui/StatusPill';
import { useMeSummary } from '@/lib/queries';
import { formatDateTime, LOCATION_TYPE_LABEL, num } from '@/lib/format';

export const Route = createFileRoute('/_app/_staff/home')({ component: StaffHome });

function StaffHome() {
  const navigate = useNavigate();
  const summary = useMeSummary();
  const [batchNumber, setBatchNumber] = useState('');

  if (summary.isPending) return <Spinner />;
  if (summary.isError) return <ErrorState error={summary.error} onRetry={() => summary.refetch()} />;
  const s = summary.data;

  const lookup = (e: FormEvent) => {
    e.preventDefault();
    const value = batchNumber.trim().toUpperCase();
    if (value) navigate({ to: '/confirm', search: { batch: value } });
  };

  return (
    <>
      <PageHeader title={s.location.name} subtitle={`${LOCATION_TYPE_LABEL[s.location.type]} · ${s.location.code}`} />

      <Card className="mb-4">
        <form onSubmit={lookup} className="space-y-4">
          <div>
            <h2 className="font-semibold">Received a batch of cards?</h2>
            <p className="text-sm text-v2-text-subtitle">Enter the batch number printed on the label.</p>
          </div>
          <TextField label="Batch number" placeholder="GH0001-01" autoCapitalize="characters" value={batchNumber} onChange={e => setBatchNumber(e.target.value)} />
          <Button type="submit" className="w-full sm:w-auto" disabled={!batchNumber.trim()}>
            Confirm a batch
          </Button>
        </form>
      </Card>

      <Card className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {s.today ? <CheckCircle2 className="w-6 h-6 text-v2-success-green" /> : <ClipboardList className="w-6 h-6 text-alt-primary" />}
          <div>
            <p className="font-semibold">{s.today ? "Today's count submitted" : "Today's count is due"}</p>
            <p className="text-sm text-v2-text-subtitle">
              {s.today ? `${num(s.today.closingCount)} cards at ${formatDateTime(s.today.submittedAt)}` : 'Submit it before midnight.'}
            </p>
          </div>
        </div>
        <Link to="/eod" className="text-sm font-semibold text-blue-800 whitespace-nowrap">
          {s.today ? 'Edit' : 'Submit'}
        </Link>
      </Card>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <StatCard label="Cards on hand" value={num(s.position)} hint="Last count plus batches received since" />
        <StatCard label="Cards on the way" value={num(s.pipeline)} hint="Ordered or in transit to you" />
      </div>

      <Card>
        <h2 className="font-semibold mb-3">Incoming batches</h2>
        {s.incoming.length === 0 ? (
          <EmptyState title="Nothing on the way" message="New batches for your location will show here." />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {s.incoming.map(b => (
              <li key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{b.batchNumber}</p>
                  <p className="text-xs text-v2-text-subtitle">{num(b.quantity)} cards{b.shipmentNumber ? ` · shipment ${b.shipmentNumber}` : ''}</p>
                </div>
                <StatusPill status={b.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
