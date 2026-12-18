import { createFileRoute, Outlet } from '@tanstack/react-router';
import { requireRole } from '@/lib/roles';

export const Route = createFileRoute('/_app/hq')({
  beforeLoad: requireRole('HQ_CARDS', 'GTW_OPS'),
  component: Outlet,
});
