import { createFileRoute, Outlet } from '@tanstack/react-router';
import { requireRole } from '@/lib/roles';

export const Route = createFileRoute('/_app/ops')({
  beforeLoad: requireRole('GTW_OPS'),
  component: Outlet,
});
