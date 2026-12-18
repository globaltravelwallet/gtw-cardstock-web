import { createFileRoute } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SelectField, TextField } from '@/components/ui/Fields';
import { EmptyState, ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/StatusPill';
import { useToast } from '@/components/ui/Toast';
import { useInviteUser, useLocations, useResendInvite, useUpdateUser, useUsers } from '@/lib/queries';
import { formatDateTime, ROLE_LABEL } from '@/lib/format';
import type { Role } from '@/lib/types';

export const Route = createFileRoute('/_app/ops/users')({ component: UsersPage });

function UsersPage() {
  const users = useUsers();
  const locations = useLocations();
  const update = useUpdateUser();
  const resend = useResendInvite();
  const toast = useToast();
  const [inviting, setInviting] = useState(false);
  const locationName = (id: number | null) => locations.data?.find(l => l.id === id)?.name ?? '';

  return (
    <>
      <PageHeader title="Users" subtitle="Each person gets their own sign-in. Invites expire after 48 hours." actions={<Button onClick={() => setInviting(v => !v)}>{inviting ? 'Close' : 'Invite user'}</Button>} />
      {inviting && <InviteUser onDone={() => setInviting(false)} />}
      <Card>
        {users.isPending ? (
          <Spinner />
        ) : users.isError ? (
          <ErrorState error={users.error} onRetry={() => users.refetch()} />
        ) : users.data.length === 0 ? (
          <EmptyState title="No users yet" />
        ) : (
          <ul className="divide-y divide-v2-border-200">
            {users.data.map(u => (
              <li key={u.id} className="py-3 flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {u.name} {u.invitePending && <Badge tone="warning">Invite pending</Badge>} {!u.active && <Badge tone="neutral">Deactivated</Badge>}
                  </p>
                  <p className="text-xs text-v2-text-subtitle truncate">
                    {u.email} · {ROLE_LABEL[u.role]}
                    {u.locationId ? ` · ${locationName(u.locationId)}` : ''} · last sign-in {formatDateTime(u.lastLoginAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {u.active && (
                    <Button
                      variant="secondary"
                      onClick={() =>
                        resend.mutate(u.id, {
                          onSuccess: () => toast({ tone: 'success', title: `Link sent to ${u.email}` }),
                          onError: error => toast({ tone: 'error', title: 'Not sent', message: error.message }),
                        })
                      }
                    >
                      {u.invitePending ? 'Resend invite' : 'Send reset link'}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() =>
                      update.mutate(
                        { id: u.id, active: !u.active },
                        { onError: error => toast({ tone: 'error', title: 'Not updated', message: error.message }) }
                      )
                    }
                  >
                    {u.active ? 'Deactivate' : 'Reactivate'}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function InviteUser({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const invite = useInviteUser();
  const locations = useLocations();
  const [form, setForm] = useState({ email: '', name: '', phone: '', role: 'LOCATION_STAFF' as Role, locationId: '' });
  const stockLocations = (locations.data ?? []).filter(l => l.active && l.type !== 'HQ');
  const needsLocation = form.role === 'LOCATION_STAFF';
  const valid = form.email.includes('@') && form.name.trim().length >= 2 && (!needsLocation || form.locationId !== '');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    invite.mutate(
      {
        email: form.email.trim(),
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        role: form.role,
        locationId: needsLocation ? Number(form.locationId) : undefined,
      },
      {
        onSuccess: () => {
          toast({ tone: 'success', title: 'Invite sent', message: form.email.trim() });
          onDone();
        },
        onError: error => toast({ tone: 'error', title: 'Not invited', message: error.message }),
      }
    );
  };

  return (
    <Card className="mb-4">
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextField label="Work email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <TextField label="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <TextField label="Phone" optional value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <SelectField label="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value as Role })}>
          {(Object.keys(ROLE_LABEL) as Role[]).map(r => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </SelectField>
        {needsLocation && (
          <SelectField label="Location" value={form.locationId} onChange={e => setForm({ ...form, locationId: e.target.value })}>
            <option value="">Choose a branch or Forex Bureau</option>
            {stockLocations.map(l => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.code})
              </option>
            ))}
          </SelectField>
        )}
        <Button type="submit" className="md:col-span-2 md:justify-self-start" loading={invite.isPending} disabled={!valid}>
          Send invite
        </Button>
      </form>
    </Card>
  );
}
