import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { TextAreaField, TextField } from '@/components/ui/Fields';
import type { BatchView } from '@/lib/types';

export function ReceiveForm({
  batch,
  submitting,
  onSubmit,
}: {
  batch: BatchView;
  submitting?: boolean;
  onSubmit: (v: { receivedQuantity: number; discrepancyNote?: string }) => void;
}) {
  const [count, setCount] = useState(String(batch.quantity));
  const [note, setNote] = useState('');
  const parsed = count === '' ? NaN : Number(count);
  const counted = Number.isInteger(parsed);
  const differs = counted && parsed !== batch.quantity;
  const valid = counted && (!differs || note.trim().length > 0);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) onSubmit({ receivedQuantity: parsed, discrepancyNote: differs ? note.trim() : undefined });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField
        label="Cards received"
        inputMode="numeric"
        value={count}
        onChange={e => setCount(e.target.value.replace(/\D/g, ''))}
        hint={`The batch label says ${batch.quantity} cards.`}
      />
      {differs && (
        <TextAreaField
          label="What is different?"
          value={note}
          maxLength={500}
          onChange={e => setNote(e.target.value)}
          placeholder="For example: 2 cards damaged in transit"
          error={note.trim() ? undefined : `You counted ${parsed}, but the batch should have ${batch.quantity}. Add a note.`}
        />
      )}
      <Button type="submit" className="w-full py-3.5" disabled={!valid} loading={submitting}>
        Confirm receipt
      </Button>
    </form>
  );
}
