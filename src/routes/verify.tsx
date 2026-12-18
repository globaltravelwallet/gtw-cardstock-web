import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { ErrorState } from '@/components/ui/Feedback';
import { verifyOtp } from '@/lib/queries';
import { CHALLENGE_KEY, saveSession } from '@/lib/session';
import { homeFor } from '@/lib/roles';

function readChallenge(): { challenge: string; email: string } | null {
  try {
    return JSON.parse(sessionStorage.getItem(CHALLENGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export const Route = createFileRoute('/verify')({
  beforeLoad: () => {
    if (!readChallenge()) throw redirect({ to: '/login' });
  },
  component: VerifyPage,
});

function VerifyPage() {
  const navigate = useNavigate();
  const pending = readChallenge();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pending) return;
    setBusy(true);
    setError(null);
    try {
      const session = await verifyOtp({ challenge: pending.challenge, code });
      sessionStorage.removeItem(CHALLENGE_KEY);
      saveSession(session);
      navigate({ to: homeFor(session.user.role) });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-xl font-bold mb-2">Check your email</h1>
      <p className="text-sm text-v2-text-subtitle mb-6">We sent a 6-digit code to {pending?.email}. It expires in 10 minutes.</p>
      <form onSubmit={submit} className="space-y-5">
        <TextField
          label="Sign-in code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
          className="[&_input]:tracking-[0.5em] [&_input]:text-lg [&_input]:font-semibold"
        />
        {error ? <ErrorState error={error} /> : null}
        <Button type="submit" className="w-full py-3.5" loading={busy} disabled={code.length !== 6}>
          Sign in
        </Button>
        <p className="text-center text-sm">
          <Link to="/login" className="text-blue-800 font-medium">
            Start again
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
