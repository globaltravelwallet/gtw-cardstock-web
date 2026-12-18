import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusPill } from '@/components/ui/StatusPill';
import { useToast } from '@/components/ui/Toast';
import { useMarkInCountry, useShipment } from '@/lib/queries';
import { getSession } from '@/lib/session';
import { formatDateTime, num } from '@/lib/format';

export const Route = createFileRoute('/_app/hq/check-in')({
  validateSearch: (s: Record<string, unknown>): { shipment?: string } => ({
    shipment: typeof s.shipment === 'string' && s.shipment.trim() ? s.shipment.trim() : undefined,
  }),
  component: CheckInPage,
});

function CheckInPage() {
  const { shipment: shipmentNumber } = Route.useSearch();
  const navigate = useNavigate();
  const toast = useToast();
  const isHq = getSession()?.user.role === 'HQ_CARDS';
  const [input, setInput] = useState(shipmentNumber ?? '');
  const [confirming, setConfirming] = useState(false);
  const shipment = useShipment(shipmentNumber);
  const markInCountry = useMarkInCountry();

  const lookup = (e: FormEvent) => {
    e.preventDefault();
    setConfirming(false);
    if (input.trim()) navigate({ to: '/hq/check-in', search: { shipment: input.trim() } });
  };

  const s = shipment.data;
  return (
    <>
      <PageHeader title="Check in a shipment" subtitle="Enter the shipment number when the consignment arrives at Head Office." />
      <div className="grid gap-4">
        <Card className="max-w-xl">
          <form onSubmit={lookup} className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <TextField label="Shipment number" className="flex-1" value={input} onChange={e => setInput(e.target.value)} />
            <Button type="submit" variant="secondary" disabled={!input.trim()}>
              Find shipment
            </Button>
          </form>
        </Card>
        {shipmentNumber && shipment.isPending && <Spinner />}
        {shipment.isError && <ErrorState error={shipment.error} />}
        {s && (
          <Card>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
              <div>
                <p className="text-lg font-bold">{s.shipmentNumber}</p>
                <p className="text-sm text-v2-text-subtitle">
                  {num(s.cardCount)} cards in {s.batchCount} batches · dispatched {formatDateTime(s.dispatchedAt)}
                  {s.carrier ? ` · ${s.carrier}` : ''}
                  {s.trackingRef ? ` (${s.trackingRef})` : ''}
                </p>
                {s.inCountryAt && <p className="text-sm text-v2-success-green mt-1">Checked in {formatDateTime(s.inCountryAt)}</p>}
              </div>
              {isHq && !s.inCountryAt && (
                <div className="flex gap-2">
                  {confirming ? (
                    <>
                      <Button variant="secondary" onClick={() => setConfirming(false)}>
                        Cancel
                      </Button>
                      <Button
                        loading={markInCountry.isPending}
                        onClick={() =>
                          markInCountry.mutate(s.shipmentNumber, {
                            onSuccess: () => {
                              setConfirming(false);
                              toast({ tone: 'success', title: 'Shipment checked in', message: `${s.batchCount} batches are now in country.` });
                            },
                            onError: error => toast({ tone: 'error', title: 'Not checked in', message: error.message }),
                          })
                        }
                      >
                        Yes, all batches arrived
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => setConfirming(true)}>Mark in country</Button>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-5">
              {s.destinations.map(d => (
                <div key={d.location.id}>
                  <p className="font-semibold mb-2">
                    {d.location.name} <span className="text-v2-text-subtitle font-normal">· {d.location.code}</span>
                  </p>
                  <ul className="divide-y divide-v2-border-200 border border-v2-border-200 rounded-xl">
                    {d.batches.map(b => (
                      <li key={b.id} className="px-4 py-3 flex items-center justify-between gap-3">
                        <span className="font-medium">{b.batchNumber}</span>
                        <span className="text-sm text-v2-text-subtitle">{num(b.quantity)} cards</span>
                        <StatusPill status={b.status} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
