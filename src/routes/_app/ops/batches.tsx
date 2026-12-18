import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, type ChangeEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SelectField, TextField } from '@/components/ui/Fields';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Badge, StatusPill } from '@/components/ui/StatusPill';
import { useToast } from '@/components/ui/Toast';
import { awaitingHq, containsCardNumber } from '@/lib/stock';
import { useApproveEarlyReceipt, useBatches, useImportCards, useResolveDiscrepancy, useUpdateBatch } from '@/lib/queries';
import { formatDateTime, num, STATUS_LABEL } from '@/lib/format';
import type { BatchStatus, BatchView } from '@/lib/types';

export const Route = createFileRoute('/_app/ops/batches')({
  validateSearch: (s: Record<string, unknown>): { status?: BatchStatus; discrepancy?: boolean; page?: number } => ({
    status: typeof s.status === 'string' && s.status in STATUS_LABEL ? (s.status as BatchStatus) : undefined,
    discrepancy: s.discrepancy === true || s.discrepancy === 'true' ? true : undefined,
    page: typeof s.page === 'number' && s.page > 1 ? s.page : undefined,
  }),
  component: BatchesPage,
});

function BatchesPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: '/ops/batches' });
  const batches = useBatches({ status: search.status, discrepancy: search.discrepancy, page: search.page ?? 1 });
  const setSearch = (patch: Partial<typeof search>) => navigate({ search: prev => ({ ...prev, page: undefined, ...patch }) });

  return (
    <>
      <PageHeader title="Batches" />
      <Card className="mb-4 flex flex-col sm:flex-row gap-4 sm:items-end">
        <SelectField label="Status" className="sm:w-56" value={search.status ?? ''} onChange={e => setSearch({ status: (e.target.value || undefined) as BatchStatus | undefined })}>
          <option value="">All statuses</option>
          {(Object.keys(STATUS_LABEL) as BatchStatus[]).map(s => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </SelectField>
        <label className="flex items-center gap-2 text-sm pb-3">
          <input type="checkbox" className="accent-alt-primary" checked={!!search.discrepancy} onChange={e => setSearch({ discrepancy: e.target.checked || undefined })} />
          Only open discrepancies
        </label>
      </Card>
      <Card>
        {batches.isPending ? (
          <Spinner />
        ) : batches.isError ? (
          <ErrorState error={batches.error} onRetry={() => batches.refetch()} />
        ) : batches.data.items.length === 0 ? (
          <EmptyState title="No batches match" />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {batches.data.items.map(b => (
              <BatchRow key={b.id} batch={b} />
            ))}
          </ul>
        )}
        {batches.data && (
          <Pagination page={batches.data.page} limit={batches.data.limit} total={batches.data.total} onPage={p => navigate({ search: prev => ({ ...prev, page: p }) })} />
        )}
      </Card>
    </>
  );
}

function BatchRow({ batch: b }: { batch: BatchView }) {
  const toast = useToast();
  const [panel, setPanel] = useState<'none' | 'resolve' | 'edit' | 'cards' | 'approve'>('none');
  const openDiscrepancy = b.receivedQuantity !== null && b.receivedQuantity !== b.quantity && !b.discrepancyResolvedAt;

  return (
    <li className="py-3">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex-1">
          <p className="font-medium">
            <span className="font-mono">{b.batchNumber}</span> · {b.location?.name}
          </p>
          <p className="text-xs text-v2-text-subtitle">
            {num(b.quantity)} cards{b.shipmentNumber ? ` · shipment ${b.shipmentNumber}` : ''}
            {b.receivedAt ? ` · ${num(b.receivedQuantity ?? 0)} received ${formatDateTime(b.receivedAt)}` : ''}
          </p>
          {b.discrepancyNote && <p className="text-xs text-v2-error-red mt-1">Note: {b.discrepancyNote}</p>}
          {b.discrepancyResolution && <p className="text-xs text-v2-success-green mt-1">Resolved: {b.discrepancyResolution}</p>}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {b.status === 'IN_TRANSIT' && b.earlyReceiptApproved && <Badge tone="warning">Early receipt approved</Badge>}
          {awaitingHq(b) && (
            <Button variant="secondary" onClick={() => setPanel(panel === 'approve' ? 'none' : 'approve')}>
              Allow early receipt
            </Button>
          )}
          {b.inCountrySkipped && <Badge tone="warning">HQ skipped</Badge>}
          {openDiscrepancy && <Badge tone="danger">Discrepancy</Badge>}
          <StatusPill status={b.status} />
          {openDiscrepancy && (
            <Button variant="secondary" onClick={() => setPanel(panel === 'resolve' ? 'none' : 'resolve')}>
              Resolve
            </Button>
          )}
          {b.status === 'ORDERED' && (
            <Button variant="secondary" onClick={() => setPanel(panel === 'edit' ? 'none' : 'edit')}>
              Edit
            </Button>
          )}
          <Button variant="ghost" onClick={() => setPanel(panel === 'cards' ? 'none' : 'cards')}>
            Card serials
          </Button>
        </div>
      </div>
      {panel === 'approve' && awaitingHq(b) && <ApprovalPanel batch={b} onDone={() => setPanel('none')} toast={toast} />}
      {panel === 'resolve' && <ResolvePanel batch={b} onDone={() => setPanel('none')} toast={toast} />}
      {panel === 'edit' && <EditPanel batch={b} onDone={() => setPanel('none')} toast={toast} />}
      {panel === 'cards' && <CardsPanel batch={b} onDone={() => setPanel('none')} toast={toast} />}
    </li>
  );
}

type ToastFn = ReturnType<typeof useToast>;

function ApprovalPanel({ batch, onDone, toast }: { batch: BatchView; onDone: () => void; toast: ToastFn }) {
  const approve = useApproveEarlyReceipt();
  const [reason, setReason] = useState('');
  return (
    <div className="mt-3 space-y-3">
      <TextField
        label={`Why can ${batch.location?.name} receive ${batch.batchNumber} before HQ check-in?`}
        hint="This exception applies only to this batch. The destination must still confirm the quantity."
        value={reason}
        maxLength={500}
        onChange={e => setReason(e.target.value)}
      />
      <Button
        loading={approve.isPending}
        disabled={reason.trim().length < 3}
        onClick={() =>
          approve.mutate(
            { id: batch.id, reason: reason.trim() },
            {
              onSuccess: () => {
                toast({ tone: 'success', title: `Early receipt approved for ${batch.batchNumber}` });
                onDone();
              },
              onError: error => toast({ tone: 'error', title: 'Not approved', message: error.message }),
            }
          )
        }
      >
        Approve exception
      </Button>
    </div>
  );
}

function ResolvePanel({ batch, onDone, toast }: { batch: BatchView; onDone: () => void; toast: ToastFn }) {
  const resolve = useResolveDiscrepancy();
  const [text, setText] = useState('');
  return (
    <div className="mt-3 flex flex-col sm:flex-row gap-3 sm:items-end">
      <TextField label="How was it resolved?" className="flex-1" value={text} maxLength={500} onChange={e => setText(e.target.value)} />
      <Button
        loading={resolve.isPending}
        disabled={text.trim().length < 3}
        onClick={() =>
          resolve.mutate(
            { id: batch.id, resolution: text.trim() },
            {
              onSuccess: () => {
                toast({ tone: 'success', title: 'Discrepancy resolved' });
                onDone();
              },
              onError: error => toast({ tone: 'error', title: 'Not resolved', message: error.message }),
            }
          )
        }
      >
        Mark resolved
      </Button>
    </div>
  );
}

function EditPanel({ batch, onDone, toast }: { batch: BatchView; onDone: () => void; toast: ToastFn }) {
  const update = useUpdateBatch();
  const [quantity, setQuantity] = useState(String(batch.quantity));
  return (
    <div className="mt-3 flex gap-3 items-end">
      <TextField label="Cards" inputMode="numeric" className="w-32" value={quantity} onChange={e => setQuantity(e.target.value.replace(/\D/g, ''))} />
      <Button
        loading={update.isPending}
        disabled={Number(quantity) < 1 || Number(quantity) === batch.quantity}
        onClick={() =>
          update.mutate(
            { id: batch.id, quantity: Number(quantity) },
            {
              onSuccess: () => {
                toast({ tone: 'success', title: `${batch.batchNumber} updated` });
                onDone();
              },
              onError: error => toast({ tone: 'error', title: 'Not updated', message: error.message }),
            }
          )
        }
      >
        Save
      </Button>
    </div>
  );
}

function CardsPanel({ batch, onDone, toast }: { batch: BatchView; onDone: () => void; toast: ToastFn }) {
  const importCards = useImportCards();
  const [csv, setCsv] = useState('');
  const [currency, setCurrency] = useState('USD');
  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    setCsv('');
    const value = (await e.target.files?.[0]?.text()) ?? '';
    if (containsCardNumber(value)) {
      toast({ tone: 'error', title: 'Check the serial list', message: 'Remove full card numbers before uploading.' });
      return;
    }
    setCsv(value);
  };
  return (
    <div className="mt-3 flex flex-col sm:flex-row gap-3 sm:items-end">
      <label className="flex-1 block border border-dashed border-v2-border-300 rounded-xl px-4 py-3 text-sm cursor-pointer">
        <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={onFile} />
        {csv ? `${csv.split(/\r?\n/).filter(Boolean).length} lines loaded` : 'Choose the SecureID serial list (one serial per line, not full card numbers)'}
      </label>
      <SelectField label="Currency" className="w-28" value={currency} onChange={e => setCurrency(e.target.value)}>
        <option value="USD">USD</option>
        <option value="GHS">GHS</option>
      </SelectField>
      <Button
        loading={importCards.isPending}
        disabled={!csv}
        onClick={() =>
          importCards.mutate(
            { id: batch.id, csv, currency },
            {
              onSuccess: r => {
                toast({
                  tone: 'success',
                  title: `${r.added} card serials added`,
                  message: r.duplicates.length ? `${r.duplicates.length} were already in stock and were skipped.` : undefined,
                });
                onDone();
              },
              onError: error => toast({ tone: 'error', title: 'Nothing imported', message: error.message }),
            }
          )
        }
      >
        Upload
      </Button>
    </div>
  );
}
