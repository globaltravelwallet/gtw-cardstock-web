import { createFileRoute, redirect } from '@tanstack/react-router';
import { getSession } from '@/lib/session';
import { homeFor } from '@/lib/roles';

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    const session = getSession();
    throw redirect({ to: session ? homeFor(session.user.role) : '/login' });
  },
});
