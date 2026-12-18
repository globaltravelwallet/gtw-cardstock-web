import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/ui/PageHeader';

export const Route = createFileRoute('/_app/ops/alerts')({ component: () => <PageHeader title="Alerts" /> });
