import { createFileRoute } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SelectField, TextField } from '@/components/ui/Fields';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/StatusPill';
import { useToast } from '@/components/ui/Toast';
import { useCreateLocation, useLocations, useSetThreshold, useUpdateLocation } from '@/lib/queries';
import { LOCATION_TYPE_LABEL } from '@/lib/format';
import type { LocationType, LocationView } from '@/lib/types';

export const Route = createFileRoute('/_app/ops/locations')({ component: LocationsPage });

function LocationsPage() {
  const locations = useLocations();
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Locations & thresholds" actions={<Button onClick={() => setAdding(a => !a)}>{adding ? 'Close' : 'Add location'}</Button>} />
      {adding && <AddLocation onDone={() => setAdding(false)} />}
      <Card>
        {locations.isPending ? (
          <Spinner />
        ) : locations.isError ? (
          <ErrorState error={locations.error} onRetry={() => locations.refetch()} />
        ) : locations.data.length === 0 ? (
          <EmptyState title="No locations yet" message="Add Head Office, then each pilot branch and Forex Bureau." />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {locations.data.map(l => (
              <LocationRow key={l.id} location={l} />
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function AddLocation({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const create = useCreateLocation();
  const [form, setForm] = useState({ code: '', name: '', type: 'BRANCH' as LocationType, city: '' });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    create.mutate(
      { code: form.code.trim().toUpperCase(), name: form.name.trim(), type: form.type, city: form.city.trim() || undefined },
      {
        onSuccess: () => {
          toast({ tone: 'success', title: 'Location added' });
          onDone();
        },
        onError: error => toast({ tone: 'error', title: 'Not added', message: error.message }),
      }
    );
  };
  return (
    <Card className="mb-4">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <TextField label="Code" placeholder="ZB-GH-ACC01" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} />
        <TextField label="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <SelectField label="Type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as LocationType })}>
          {(Object.keys(LOCATION_TYPE_LABEL) as LocationType[]).map(t => (
            <option key={t} value={t}>
              {LOCATION_TYPE_LABEL[t]}
            </option>
          ))}
        </SelectField>
        <TextField label="City" optional value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
        <Button type="submit" className="md:col-span-4 md:justify-self-start" loading={create.isPending} disabled={form.code.trim().length < 3 || form.name.trim().length < 2}>
          Add location
        </Button>
      </form>
    </Card>
  );
}

function LocationRow({ location: l }: { location: LocationView }) {
  const toast = useToast();
  const setThreshold = useSetThreshold();
  const update = useUpdateLocation();
  const [min, setMin] = useState(l.threshold ? String(l.threshold.minStock) : '');
  const [reorder, setReorder] = useState(l.threshold ? String(l.threshold.reorderQuantity) : '');
  const canHoldStock = l.type !== 'HQ';
  const changed = min !== String(l.threshold?.minStock ?? '') || reorder !== String(l.threshold?.reorderQuantity ?? '');

  return (
    <li className="py-4 flex flex-col lg:flex-row lg:items-end gap-4">
      <div className="flex-1">
        <p className="font-medium">
          {l.name} {!l.active && <Badge tone="neutral">Inactive</Badge>}
        </p>
        <p className="text-xs text-v2-text-subtitle">
          {LOCATION_TYPE_LABEL[l.type]} · {l.code}
          {l.city ? ` · ${l.city}` : ''}
        </p>
      </div>
      {canHoldStock && (
        <div className="flex gap-3 items-end">
          <TextField label="Minimum" inputMode="numeric" className="w-28" value={min} onChange={e => setMin(e.target.value.replace(/\D/g, ''))} />
          <TextField label="Reorder qty" inputMode="numeric" className="w-28" value={reorder} onChange={e => setReorder(e.target.value.replace(/\D/g, ''))} />
          <Button
            variant="secondary"
            disabled={!changed || min === '' || !reorder || Number(reorder) < 1}
            loading={setThreshold.isPending}
            onClick={() =>
              setThreshold.mutate(
                { id: l.id, minStock: Number(min), reorderQuantity: Number(reorder) },
                {
                  onSuccess: () => toast({ tone: 'success', title: `Threshold saved for ${l.name}` }),
                  onError: error => toast({ tone: 'error', title: 'Not saved', message: error.message }),
                }
              )
            }
          >
            Save
          </Button>
        </div>
      )}
      <Button
        variant="ghost"
        loading={update.isPending}
        onClick={() =>
          update.mutate(
            { id: l.id, active: !l.active },
            { onError: error => toast({ tone: 'error', title: 'Not updated', message: error.message }) }
          )
        }
      >
        {l.active ? 'Deactivate' : 'Reactivate'}
      </Button>
    </li>
  );
}
