import type { ReactNode } from 'react';
import { STATUS_LABEL } from '@/lib/format';
import type { BatchStatus } from '@/lib/types';

const STATUS_STYLE: Record<BatchStatus, string> = {
  ORDERED: 'bg-gray-100 text-gray-700',
  IN_TRANSIT: 'bg-v2-golden-200 text-secondary',
  IN_COUNTRY: 'bg-white border border-alt-primary text-alt-primary',
  RECEIVED: 'bg-green-50 text-v2-success-green',
};

export function StatusPill({ status }: { status: BatchStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

const TONE = {
  danger: 'bg-red-50 text-v2-error-red',
  warning: 'bg-v2-golden-100 text-alt-primary',
  success: 'bg-green-50 text-v2-success-green',
  neutral: 'bg-gray-100 text-gray-700',
};

export function Badge({ tone, children }: { tone: keyof typeof TONE; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${TONE[tone]}`}>{children}</span>;
}
