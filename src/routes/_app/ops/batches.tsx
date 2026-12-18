import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/ui/PageHeader';

export const Route = createFileRoute('/_app/ops/batches')({
  validateSearch: (s: Record<string, unknown>): { discrepancy?: boolean } => ({
    discrepancy: s.discrepancy === true || s.discrepancy === 'true' ? true : undefined,
  }),
  component: () => <PageHeader title="Batches" />,
});
