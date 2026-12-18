import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { ErrorState } from '@/components/ui/Feedback';
import { useToast } from '@/components/ui/Toast';
import { setPassword } from '@/lib/queries';

export const Route = createFileRoute('/set-password')({
  validateSearch: (s: Record<string, unknown>): { token?: string } => ({
    token: typeof s.token === 'string' ? s.token : undefined,
  }),
  component: SetPasswordPage,
});

function SetPasswordPage() {
  const { token } = Route.useSearch();
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const tooShort = password.length > 0 && password.length < 10;
  const mismatch = confirm.length > 0 && confirm !== password;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    setError(null);
    try {
      await setPassword({ token, password });
      toast({ tone: 'success', title: 'Password set', message: 'Sign in with your new password.' });
      navigate({ to: '/login' });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <AuthLayout>
        <h1 className="text-xl font-bold mb-2">This link is incomplete</h1>
        <p className="text-sm text-v2-text-subtitle mb-4">Open the link from your email again, or ask for a new one.</p>
        <Link to="/forgot-password" className="text-sm text-blue-800 font-medium">
          Send me a new link
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h1 className="text-xl font-bold mb-2">Set your password</h1>
      <p className="text-sm text-v2-text-subtitle mb-6">Use at least 10 characters.</p>
      <form onSubmit={submit} className="space-y-5">
        <TextField label="New password" type="password" autoComplete="new-password" value={password} onChange={e => setPw(e.target.value)} error={tooShort ? 'Use at least 10 characters.' : undefined} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} error={mismatch ? 'The passwords do not match.' : undefined} />
        {error ? <ErrorState error={error} /> : null}
        <Button type="submit" className="w-full py-3.5" loading={busy} disabled={password.length < 10 || confirm !== password}>
          Set password
        </Button>
      </form>
    </AuthLayout>
  );
}
