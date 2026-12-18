import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { ErrorState } from '@/components/ui/Feedback';
import { login } from '@/lib/queries';
import { CHALLENGE_KEY, getDeviceToken, getSession, saveSession } from '@/lib/session';
import { homeFor } from '@/lib/roles';

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    const session = getSession();
    if (session) throw redirect({ to: homeFor(session.user.role) });
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await login({ email, password, deviceToken: getDeviceToken() });
      if (result.otpRequired) {
        sessionStorage.setItem(CHALLENGE_KEY, JSON.stringify({ challenge: result.challenge, email }));
        navigate({ to: '/verify' });
      } else {
        saveSession(result.session);
        navigate({ to: homeFor(result.session.user.role) });
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-xl font-bold mb-2">Card stock sign in</h1>
      <p className="text-sm text-v2-text-subtitle mb-6">For Zenith Bank Ghana branches, Forex Bureaux and the GTW team.</p>
      <form onSubmit={submit} className="space-y-5">
        <TextField label="Work email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required />
        <TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
        {error ? <ErrorState error={error} /> : null}
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm text-blue-800 font-medium">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full py-3.5" loading={busy} disabled={!email || !password}>
          Continue
        </Button>
      </form>
    </AuthLayout>
  );
}
