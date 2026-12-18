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
import { num } from '@/lib/format';

export const Route = createFileRoute('/_app/ops/new-order')({
  validateSearch: (s: Record<string, unknown>): { alertIds?: string } => ({
    alertIds: typeof s.alertIds === 'string' && /^\d+(,\d+)*$/.test(s.alertIds) ? s.alertIds : undefined,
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
  const [alertIds, setAlertIds] = useState<number[]>([]);
  const [draftError, setDraftError] = useState<unknown>(null);
  const [loadingDraft, setLoadingDraft] = useState(!!alertParam);

  useEffect(() => {
    if (!alertParam) return;
    draftFromAlerts(alertParam.split(',').map(Number))
      .then(draft => {
        setAlertIds(draft.alertIds);
        if (draft.allocations.length) {
          setRows(draft.allocations.map(a => ({ locationId: String(a.locationId), quantity: String(a.quantity) })));
        }
      })
      .catch(setDraftError)
      .finally(() => setLoadingDraft(false));
  }, [alertParam]);

  const stockLocations = (locations.data ?? []).filter(l => l.active && l.type !== 'HQ');
  const chosen = rows.map(r => r.locationId).filter(Boolean);
  const duplicate = new Set(chosen).size !== chosen.length;
  const valid = rows.length > 0 && !duplicate && rows.every(r => r.locationId && Number(r.quantity) >= 1);
  const total = rows.reduce((sum, r) => sum + (Number(r.quantity) || 0), 0);
  const setRow = (i: number, patch: Partial<Row>) => setRows(rs => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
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

  if (locations.isPending || loadingDraft) return <Spinner />;
  if (locations.isError) return <ErrorState error={locations.error} onRetry={() => locations.refetch()} />;

  return (
    <>
      <PageHeader
        title="New order"
        subtitle={alertIds.length ? `Prefilled from ${alertIds.length} low-stock alert(s). Adjust before saving.` : 'One batch per destination. SecureID packs and labels each batch for its location.'}
      />
      {draftError ? <ErrorState error={draftError} /> : null}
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
