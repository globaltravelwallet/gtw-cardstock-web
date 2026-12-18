import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { CheckCircle2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusPill } from '@/components/ui/StatusPill';
import { useToast } from '@/components/ui/Toast';
import { awaitingHq } from '@/lib/stock';
import { ReceiveForm } from '@/components/staff/ReceiveForm';
import { useMyBatch, useReceiveBatch } from '@/lib/queries';
import { formatDateTime, num } from '@/lib/format';

export const Route = createFileRoute('/_app/_staff/confirm')({
  validateSearch: (s: Record<string, unknown>): { batch?: string } => ({
    batch: typeof s.batch === 'string' && s.batch.trim() ? s.batch.trim().toUpperCase() : undefined,
  }),
  component: ConfirmPage,
});

function ConfirmPage() {
  const { batch: batchNumber } = Route.useSearch();
  const navigate = useNavigate();
  const toast = useToast();
  const [input, setInput] = useState(batchNumber ?? '');
  const batch = useMyBatch(batchNumber);
  const receive = useReceiveBatch();

  const lookup = (e: FormEvent) => {
    e.preventDefault();
    const value = input.trim().toUpperCase();
    if (value) navigate({ to: '/confirm', search: { batch: value } });
  };

  return (
    <>
      <PageHeader title="Confirm a batch" subtitle="Check the cards against the batch label, then confirm what you received." />
      <div className="grid gap-4 max-w-xl">
        <Card>
          <form onSubmit={lookup} className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <TextField label="Batch number" className="flex-1" placeholder="GH0001-01" value={input} onChange={e => setInput(e.target.value)} />
            <Button type="submit" variant="secondary" disabled={!input.trim()}>
              Find batch
            </Button>
          </form>
        </Card>

        {batchNumber && batch.isPending && <Spinner />}
        {batch.isError && <ErrorState error={batch.error} />}

        {batch.data && (
          <Card>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-sm text-v2-text-subtitle">Batch</p>
                <p className="text-lg font-bold">{batch.data.batchNumber}</p>
                <p className="text-sm text-v2-text-subtitle">
                  {num(batch.data.quantity)} cards{batch.data.shipmentNumber ? ` · shipment ${batch.data.shipmentNumber}` : ''}
                </p>
              </div>
              <StatusPill status={batch.data.status} />
            </div>

            {batch.data.status === 'RECEIVED' ? (
              <div className="flex gap-3 items-start rounded-xl bg-green-50 p-4 text-sm">
                <CheckCircle2 className="w-5 h-5 text-v2-success-green shrink-0" />
                <p>
                  Confirmed: {num(batch.data.receivedQuantity ?? 0)} cards on {formatDateTime(batch.data.receivedAt)}.{' '}
                  <Link to="/home" className="font-semibold text-blue-800">
                    Back to home
                  </Link>
                </p>
              </div>
            ) : batch.data.status === 'ORDERED' ? (
              <p className="text-sm text-v2-text-subtitle">This batch has not been dispatched yet. Check the number on the label.</p>
            ) : awaitingHq(batch.data) ? (
              <div className="space-y-3">
                <p className="text-sm">Waiting for Head Office to check in this shipment. If the batch is already here, contact GTW operations.</p>
                <Button variant="secondary" onClick={() => batch.refetch()}>Refresh status</Button>
              </div>
            ) : (
              <ReceiveForm
                key={batch.data.id}
                batch={batch.data}
                submitting={receive.isPending}
                onSubmit={values =>
                  receive.mutate(
                    { batchNumber: batch.data.batchNumber, ...values },
                    {
                      onSuccess: () => toast({ tone: 'success', title: 'Batch confirmed', message: `${batch.data.batchNumber} is now marked as received.` }),
                      onError: error => toast({ tone: 'error', title: 'Not confirmed', message: error.message }),
                    }
                  )
                }
              />
            )}
          </Card>
        )}
      </div>
    </>
  );
}
