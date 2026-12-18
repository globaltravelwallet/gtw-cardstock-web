import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/StatusPill';
import { useToast } from '@/components/ui/Toast';
import { useBatches, useDispatch, useImportShipments, useShipments } from '@/lib/queries';
import { formatDateTime, num, toLocalInputValue } from '@/lib/format';

export const Route = createFileRoute('/_app/ops/shipments')({ component: OpsShipmentsPage });

function OpsShipmentsPage() {
  const shipments = useShipments();
  return (
    <>
      <PageHeader title="Shipments" subtitle="Record what SecureID dispatched, from their manifest email." />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <RecordDispatch />
        <ImportCsv />
      </div>
      <Card>
        <h2 className="font-semibold mb-3">All shipments</h2>
        {shipments.isPending ? (
          <Spinner />
        ) : shipments.isError ? (
          <ErrorState error={shipments.error} onRetry={() => shipments.refetch()} />
        ) : shipments.data.length === 0 ? (
          <EmptyState title="No shipments recorded yet" />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {shipments.data.map(s => (
              <li key={s.id}>
                <Link to="/hq/check-in" search={{ shipment: s.shipmentNumber }} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{s.shipmentNumber}</p>
                    <p className="text-xs text-v2-text-subtitle">
                      {num(s.cardCount)} cards · {s.batchCount} batches · {formatDateTime(s.dispatchedAt)}
                    </p>
                  </div>
                  {s.inCountryAt ? <Badge tone="success">In country</Badge> : <Badge tone="warning">In transit</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function RecordDispatch() {
  const toast = useToast();
  const dispatch = useDispatch();
  const ordered = useBatches({ status: 'ORDERED', limit: 100 });
  const [form, setForm] = useState({ shipmentNumber: '', carrier: '', trackingRef: '', dispatchedAt: toLocalInputValue(new Date()) });
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (n: string) => setSelected(s => (s.includes(n) ? s.filter(x => x !== n) : [...s, n]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch.mutate(
      {
        shipmentNumber: form.shipmentNumber.trim(),
        carrier: form.carrier.trim() || undefined,
        trackingRef: form.trackingRef.trim() || undefined,
        dispatchedAt: new Date(form.dispatchedAt).toISOString(),
        batchNumbers: selected,
      },
      {
        onSuccess: s => {
          toast({ tone: 'success', title: `Shipment ${s.shipmentNumber} recorded`, message: `${s.batchCount} batches are in transit.` });
          setSelected([]);
          setForm(f => ({ ...f, shipmentNumber: '', trackingRef: '' }));
        },
        onError: error => toast({ tone: 'error', title: 'Not recorded', message: error.message }),
      }
    );
  };

  return (
    <Card>
      <h2 className="font-semibold mb-4">Record a dispatch</h2>
      <form onSubmit={submit} className="space-y-4">
        <TextField label="Shipment number" value={form.shipmentNumber} onChange={e => setForm({ ...form, shipmentNumber: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Carrier" optional value={form.carrier} onChange={e => setForm({ ...form, carrier: e.target.value })} />
          <TextField label="Tracking reference" optional value={form.trackingRef} onChange={e => setForm({ ...form, trackingRef: e.target.value })} />
        </div>
        <TextField label="Dispatched at" type="datetime-local" value={form.dispatchedAt} onChange={e => setForm({ ...form, dispatchedAt: e.target.value })} />
        <div>
          <p className="text-sm font-medium text-v2-input-label mb-2">Batches in this shipment</p>
          {ordered.isPending ? (
            <Spinner />
          ) : ordered.isError ? (
            <ErrorState error={ordered.error} />
          ) : ordered.data.items.length === 0 ? (
            <p className="text-sm text-v2-text-subtitle">No batches waiting for dispatch.</p>
          ) : (
            <ul className="max-h-64 overflow-y-auto border border-v2-border-200 rounded-xl divide-y divide-v2-border-200">
              {ordered.data.items.map(b => (
                <li key={b.id}>
                  <label className="flex items-center gap-3 px-4 py-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={selected.includes(b.batchNumber)} onChange={() => toggle(b.batchNumber)} className="accent-alt-primary" />
                    <span className="font-mono">{b.batchNumber}</span>
                    <span className="flex-1 text-v2-text-subtitle">{b.location?.name}</span>
                    <span>{num(b.quantity)}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button type="submit" loading={dispatch.isPending} disabled={form.shipmentNumber.trim().length < 3 || selected.length === 0 || !form.dispatchedAt}>
          Record dispatch ({selected.length})
        </Button>
      </form>
    </Card>
  );
}

function ImportCsv() {
  const toast = useToast();
  const importShipments = useImportShipments();
  const [csv, setCsv] = useState('');
  const [fileName, setFileName] = useState('');
  const [dispatchedAt, setDispatchedAt] = useState(toLocalInputValue(new Date()));

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setCsv(await file.text());
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    importShipments.mutate(
      { csv, dispatchedAt: new Date(dispatchedAt).toISOString() },
      {
        onSuccess: r => {
          toast({ tone: 'success', title: 'Shipments imported', message: r.shipments.join(', ') });
          setCsv('');
          setFileName('');
        },
        onError: error => toast({ tone: 'error', title: 'Nothing imported', message: error.message }),
      }
    );
  };

  return (
    <Card>
      <h2 className="font-semibold mb-1">Import from CSV</h2>
      <p className="text-sm text-v2-text-subtitle mb-4">
        Columns <code>shipmentNumber,batchNumber</code>, one row per batch. All rows are recorded, or none are.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block border border-dashed border-v2-border-300 rounded-xl px-4 py-6 text-center text-sm cursor-pointer hover:bg-v2-bg-dashboard">
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={onFile} />
          {fileName || 'Choose a CSV file'}
        </label>
        <TextField label="Dispatched at" type="datetime-local" value={dispatchedAt} onChange={e => setDispatchedAt(e.target.value)} />
        <Button type="submit" loading={importShipments.isPending} disabled={!csv || !dispatchedAt}>
          Import
        </Button>
      </form>
    </Card>
  );
}
