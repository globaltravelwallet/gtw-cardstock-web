import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SelectField, TextAreaField, TextField } from '@/components/ui/Fields';
import { ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { draftFromAlerts, useCreateOrder, useLocations } from '@/lib/queries';
import { selectedAlertIds } from '@/lib/stock';
import { num } from '@/lib/format';

export const Route = createFileRoute('/_app/ops/new-order')({
  validateSearch: (s: Record<string, unknown>): { alertIds?: string } => ({
    alertIds: /^\d+(,\d+)*$/.test(String(s.alertIds)) ? String(s.alertIds) : undefined,
  }),
  component: NewOrderPage,
});

interface Row {
  locationId: string;
  quantity: string;
}

function NewOrderPage() {
  const { alertIds: alertParam } = Route.useSearch();
  const navigate = useNavigate();
  const toast = useToast();
  const locations = useLocations();
  const create = useCreateOrder();
  const [rows, setRows] = useState<Row[]>([{ locationId: '', quantity: '' }]);
  const [notes, setNotes] = useState('');
  const [alertsByLocation, setAlertsByLocation] = useState<Record<number, number[]>>({});
  const [draftError, setDraftError] = useState<unknown>(null);
  const [loadingDraft, setLoadingDraft] = useState(!!alertParam);

  useEffect(() => {
    let cancelled = false;
    setNotes('');
    setAlertsByLocation({});
    setRows([{ locationId: '', quantity: '' }]);
    setDraftError(null);
    setLoadingDraft(!!alertParam);
    if (!alertParam) return;
    draftFromAlerts(alertParam.split(',').map(Number))
      .then(draft => {
        if (cancelled) return;
        if (!draft.alertsByLocation) throw new Error('Update the card stock API before ordering from alerts.');
        setAlertsByLocation(draft.alertsByLocation);
        if (draft.allocations.length) {
          setRows(draft.allocations.map(a => ({ locationId: String(a.locationId), quantity: String(a.quantity) })));
        }
      })
      .catch(error => {
        if (!cancelled) setDraftError(error);
      })
      .finally(() => {
        if (!cancelled) setLoadingDraft(false);
      });
    return () => {
      cancelled = true;
    };
  }, [alertParam]);

  const stockLocations = (locations.data ?? []).filter(l => l.active && l.type !== 'HQ');
  const chosen = rows.map(r => r.locationId).filter(Boolean);
  const alertIds = selectedAlertIds(chosen, alertsByLocation);
  const duplicate = new Set(chosen).size !== chosen.length;
  const valid =
    (!alertParam || alertIds.length > 0) &&
    rows.length > 0 && rows.length <= 99 && !duplicate &&
    rows.every(r => stockLocations.some(l => String(l.id) === r.locationId) && Number(r.quantity) >= 1 && Number(r.quantity) <= 10000);
  const total = rows.reduce((sum, r) => sum + (Number(r.quantity) || 0), 0);
  const setRow = (i: number, patch: Partial<Row>) => setRows(rs => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid || create.isPending) return;
    create.mutate(
      {
        allocations: rows.map(r => ({ locationId: Number(r.locationId), quantity: Number(r.quantity) })),
        notes: notes.trim() || undefined,
        alertIds: alertIds.length ? alertIds : undefined,
      },
      {
        onSuccess: order => {
          toast({ tone: 'success', title: `${order.reference} created`, message: `${order.batches.length} batch numbers to send to SecureID.` });
          navigate({ to: '/ops/orders' });
        },
        onError: error => toast({ tone: 'error', title: 'Order not created', message: error.message }),
      }
    );
  };

  if (draftError) return <ErrorState error={draftError} />;
  if (locations.isPending || loadingDraft) return <Spinner />;
  if (locations.isError) return <ErrorState error={locations.error} onRetry={() => locations.refetch()} />;

  return (
    <>
      <PageHeader
        title="New order"
        subtitle={alertIds.length ? `Prefilled from ${alertIds.length} low-stock alert(s). Adjust before saving.` : 'One batch per destination. SecureID packs and labels each batch for its location.'}
      />
      {alertParam && !alertIds.length && (
        <p className="mb-4 text-sm text-v2-error-red">Keep a selected alert destination or start a manual order.</p>
      )}
      <Card className="max-w-3xl">
        <form onSubmit={submit} className="space-y-5">
          {rows.map((row, i) => (
            <div key={i} className="flex gap-3 items-end">
              <SelectField label={i === 0 ? 'Destination' : ''} aria-label="Destination" className="flex-1" value={row.locationId} onChange={e => setRow(i, { locationId: e.target.value })}>
                <option value="">Choose a location</option>
                {stockLocations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.code})
                  </option>
                ))}
              </SelectField>
              <TextField label={i === 0 ? 'Cards' : ''} aria-label="Cards" inputMode="numeric" className="w-32" value={row.quantity} onChange={e => setRow(i, { quantity: e.target.value.replace(/\D/g, '') })} />
              <Button variant="ghost" aria-label="Remove destination" disabled={rows.length === 1} onClick={() => setRows(rs => rs.filter((_, j) => j !== i))}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          {duplicate && <p className="text-sm text-v2-error-red">Each location can only appear once.</p>}
          <Button variant="secondary" onClick={() => setRows(rs => [...rs, { locationId: '', quantity: '' }])} disabled={rows.length >= 99}>
            <Plus className="w-4 h-4" /> Add destination
          </Button>
          <TextAreaField label="Notes" optional value={notes} maxLength={500} onChange={e => setNotes(e.target.value)} />
          <div className="flex items-center justify-between">
            <p className="text-sm">
              Total: <span className="font-semibold">{num(total)} cards</span>
            </p>
            <Button type="submit" loading={create.isPending} disabled={!valid}>
              Create order
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
