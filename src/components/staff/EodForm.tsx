import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { formatDateTime } from '@/lib/format';
import type { EodView } from '@/lib/types';

const digits = (v: string) => v.replace(/\D/g, '');
const optionalNumber = (v: string) => (v === '' ? undefined : Number(v));

export function EodForm({
  initial,
  submitting,
  onSubmit,
}: {
  initial: EodView | null;
  submitting?: boolean;
  onSubmit: (v: { closingCount: number; issuedToday?: number; damaged?: number }) => void;
}) {
  const [closing, setClosing] = useState(initial ? String(initial.closingCount) : '');
  const [issued, setIssued] = useState(initial?.issuedToday != null ? String(initial.issuedToday) : '');
  const [damaged, setDamaged] = useState(initial?.damaged != null ? String(initial.damaged) : '');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (closing === '') return;
    onSubmit({ closingCount: Number(closing), issuedToday: optionalNumber(issued), damaged: optionalNumber(damaged) });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextField
        label="Cards in stock at close of business"
        inputMode="numeric"
        value={closing}
        onChange={e => setClosing(digits(e.target.value))}
        hint={initial
          ? `Correct the count as of ${formatDateTime(initial.submittedAt)}. Later receipts are added automatically.`
          : 'Count every unsold GTW card at your location.'}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="Cards issued today" optional inputMode="numeric" value={issued} onChange={e => setIssued(digits(e.target.value))} />
        <TextField label="Damaged cards" optional inputMode="numeric" value={damaged} onChange={e => setDamaged(digits(e.target.value))} />
      </div>
      <Button type="submit" className="w-full py-3.5" disabled={closing === ''} loading={submitting}>
        {initial ? 'Update count' : 'Submit count'}
      </Button>
    </form>
  );
}
