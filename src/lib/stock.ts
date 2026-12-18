import type { BatchView } from './types';

export function selectedAlertIds(destinations: string[], alertsByLocation: Record<number, number[]>) {
  return destinations.flatMap(id => alertsByLocation[Number(id)] ?? []);
}

export function containsCardNumber(csv: string) {
  return csv.split(/\r?\n/).some(line => /^\d{13,19}$/.test(line.replace(/[-\s]/g, '')));
}

export function awaitingHq(batch: Pick<BatchView, 'status' | 'earlyReceiptApproved'>) {
  return batch.status === 'IN_TRANSIT' && !batch.earlyReceiptApproved;
}
