import { createFileRoute, Outlet } from '@tanstack/react-router';
import { requireRole } from '@/lib/roles';

export const Route = createFileRoute('/_app/_staff')({
  beforeLoad: requireRole('LOCATION_STAFF'),
  component: Outlet,
});
