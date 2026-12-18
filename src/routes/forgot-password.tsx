import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { ErrorState } from '@/components/ui/Feedback';
import { forgotPassword } from '@/lib/queries';

export const Route = createFileRoute('/forgot-password')({ component: ForgotPasswordPage });

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-xl font-bold mb-2">Reset your password</h1>
      {sent ? (
        <p className="text-sm text-v2-text-subtitle mb-6">If that email has an account, we have sent a link to set a new password. It expires in 48 hours.</p>
      ) : (
        <form onSubmit={submit} className="space-y-5 mt-6">
          <TextField label="Work email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          {error ? <ErrorState error={error} /> : null}
          <Button type="submit" className="w-full py-3.5" loading={busy} disabled={!email}>
            Send link
          </Button>
        </form>
      )}
      <p className="text-center text-sm mt-6">
        <Link to="/login" className="text-blue-800 font-medium">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
