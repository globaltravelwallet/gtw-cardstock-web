import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/ui/PageHeader';

export const Route = createFileRoute('/_app/ops/')({ component: () => <PageHeader title="Overview" /> });
