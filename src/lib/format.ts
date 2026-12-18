import type { AlertType, BatchStatus, LocationType, Role } from './types';

export const STATUS_LABEL: Record<BatchStatus, string> = {
  ORDERED: 'Ordered',
  IN_TRANSIT: 'In transit',
  IN_COUNTRY: 'In country',
  RECEIVED: 'Received',
};

export const ROLE_LABEL: Record<Role, string> = {
  LOCATION_STAFF: 'Branch / FB staff',
  HQ_CARDS: 'Zenith HQ cards team',
  GTW_OPS: 'GTW operations',
};

export const LOCATION_TYPE_LABEL: Record<LocationType, string> = {
  BRANCH: 'Branch',
  FOREX_BUREAU: 'Forex Bureau',
  HQ: 'Head Office',
};

export const ALERT_LABEL: Record<AlertType, string> = {
  LOW_STOCK: 'Low stock',
  MISSING_EOD: 'Missing count',
  DISCREPANCY: 'Discrepancy',
  HQ_SKIPPED: 'HQ check-in skipped',
};

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Africa/Accra',
});
const dateOnly = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatDateTime(iso: string | null): string {
  return iso ? `${dateTime.format(new Date(iso))} GMT` : '—';
}

/** For YYYY-MM-DD values (report and alert dates). */
export function formatDate(ymd: string | null): string {
  return ymd ? dateOnly.format(new Date(`${ymd}T00:00:00Z`)) : '—';
}

export function num(n: number): string {
  return n.toLocaleString('en-GB');
}

/** Value for <input type="datetime-local"> in the browser's zone. */
export function toLocalInputValue(d: Date): string {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
